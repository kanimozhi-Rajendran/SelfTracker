// Smart Adaptive Daily Routine Engine for LifeOS
import type { UserAccount } from '../db/dbService';
import type { DailyRoutine, RoutineTask, DailyCheckIn, LifeOSData } from '../db/db';

export const routineService = {
  // Helper to parse time strings like "06:30 AM" or "10:30 PM"
  parseTime: (timeStr: string): { hour: number; minute: number } => {
    const clean = timeStr.trim().toUpperCase();
    const match = clean.match(/^(\d+):(\d+)\s*(AM|PM)$/);
    if (!match) return { hour: 7, minute: 0 };
    
    let hour = parseInt(match[1]);
    const minute = parseInt(match[2]);
    const period = match[3];
    
    if (period === 'PM' && hour < 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    
    return { hour, minute };
  },

  // Helper to format time into "HH:MM AM/PM"
  formatTime: (hour: number, minute: number): string => {
    const period = hour >= 12 ? 'PM' : 'AM';
    let h = hour % 12;
    if (h === 0) h = 12;
    const m = minute.toString().padStart(2, '0');
    return `${h}:${m} ${period}`;
  },

  // Generate a routine dynamically driven by the user's actual habits and tasks
  generateRoutine: (userAccount: UserAccount, date: string, checkIn?: DailyCheckIn): DailyRoutine => {
    const data = userAccount.data;
    const onboarding = userAccount.onboarding;
    
    // Time windows from user onboarding
    const wakeUpStr = onboarding?.personal.wakeUpTime || '07:00 AM';
    const sleepStr = onboarding?.personal.sleepTime || '11:00 PM';
    const initialAvailable = onboarding?.personal.availableTime || 'more_120';
    
    const { hour: wakeHour, minute: wakeMin } = routineService.parseTime(wakeUpStr);
    const { hour: sleepHour } = routineService.parseTime(sleepStr);
    
    // Compute dynamic schedule slots
    const morningTime = routineService.formatTime(Math.min(11, wakeHour + 1), wakeMin);
    const afternoonTime = '01:00 PM';
    const eveningTime = '06:00 PM';
    const nightTime = routineService.formatTime(Math.max(18, sleepHour - 1), 0);

    const taskPool: RoutineTask[] = [];
    const activeHabits = data.habits || [];

    // 1. Build tasks directly from the user's active habits
    activeHabits.forEach((habit, idx) => {
      // Determine slot based on habit's configured time or smart category defaults
      let scheduledTime = habit.time;
      if (!scheduledTime) {
        switch (habit.category) {
          case 'health':
            scheduledTime = morningTime;
            break;
          case 'productivity':
            scheduledTime = afternoonTime;
            break;
          case 'learning':
            scheduledTime = eveningTime;
            break;
          case 'wellness':
            scheduledTime = nightTime;
            break;
          default:
            scheduledTime = morningTime;
        }
      }

      // Determine duration and mapped category
      let duration = 30;
      let taskCategory: RoutineTask['category'] = 'personal';
      if (habit.category === 'health') {
        duration = 20;
        taskCategory = 'health';
      } else if (habit.category === 'wellness') {
        duration = 15;
        taskCategory = 'wellness';
      } else if (habit.category === 'learning') {
        duration = 45;
        taskCategory = 'learning';
      } else if (habit.category === 'productivity') {
        duration = 45;
        taskCategory = 'career';
      } else if (habit.category === 'finance') {
        duration = 15;
        taskCategory = 'finance';
      }

      taskPool.push({
        id: `task_h_${habit.id || idx}`,
        label: habit.label,
        title: habit.label,
        time: scheduledTime,
        category: taskCategory,
        duration,
        priority: idx < 2 ? 'high' : 'medium',
        completed: false,
        status: 'todo',
        skipped: false,
        mandatory: idx === 0,
        linkedHabitId: habit.id,
        reminderEnabled: habit.reminderEnabled !== false,
        dueDate: date,
        subtasks: [],
        labels: [],
        xpReward: idx < 2 ? 50 : 30
      });
    });

    // 2. Build tasks from user's custom goals (if any)
    const activeGoals = data.goals || [];
    activeGoals.forEach((goal, idx) => {
      if (goal.label && goal.label.trim()) {
        taskPool.push({
          id: `task_g_${goal.id || idx}`,
          label: `Goal Focus: ${goal.label}`,
          title: `Goal Focus: ${goal.label}`,
          time: eveningTime,
          category: goal.category === 'fitness' ? 'health' : goal.category === 'learning' ? 'learning' : 'career',
          duration: 30,
          priority: 'high',
          completed: false,
          status: 'todo',
          skipped: false,
          mandatory: false,
          linkedGoalId: goal.id,
          dueDate: date,
          subtasks: [],
          labels: [],
          xpReward: 50
        });
      }
    });

    // If user has zero habits and zero goals, return clean empty routine
    if (taskPool.length === 0) {
      return {
        date,
        checkIn,
        tasks: [],
        adaptiveFeedback: "Add your first habit or custom task to build today's smart daily plan.",
        overallStatus: 'normal'
      };
    }

    // Deduplicate by task label
    const seenLabels = new Set<string>();
    let uniqueTasks = taskPool.filter(t => {
      const labelKey = t.label.toLowerCase().trim();
      if (seenLabels.has(labelKey)) return false;
      seenLabels.add(labelKey);
      return true;
    });

    // --- Adaptive Adjustments based on Daily Check-In Biometrics ---
    let feedback = '';
    let status: DailyRoutine['overallStatus'] = 'normal';
    
    const timeLimitVal = checkIn ? checkIn.availableTime : initialAvailable;
    let maxMinutesAllowed = 240;
    if (timeLimitVal === 'less_30') maxMinutesAllowed = 30;
    else if (timeLimitVal === '30_60') maxMinutesAllowed = 60;
    else if (timeLimitVal === '60_120') maxMinutesAllowed = 120;

    const moodVal = checkIn ? checkIn.mood : 'Neutral';
    const energyVal = checkIn ? checkIn.energy : 6;
    
    const isStressedOrTired = moodVal === 'Stressed' || moodVal === 'Tired';
    const isLowEnergy = energyVal < 5;
    
    // Sort tasks: High priority and Mandatory first
    uniqueTasks.sort((a, b) => {
      if (a.priority === 'high' && b.priority !== 'high') return -1;
      if (a.priority !== 'high' && b.priority === 'high') return 1;
      if (a.mandatory && !b.mandatory) return -1;
      if (!a.mandatory && b.mandatory) return 1;
      return 0;
    });

    // Adjust tasks dynamically based on biometrics
    if (isStressedOrTired || isLowEnergy) {
      status = 'simplified';
      
      // 1. Keep high priority or mandatory tasks
      if (uniqueTasks.length > 2) {
        uniqueTasks = uniqueTasks.filter((t, i) => t.priority === 'high' || t.mandatory || i === 0);
      }
      
      // 2. Reduce duration by 50%
      uniqueTasks = uniqueTasks.map(t => {
        const orig = t.duration;
        const reduced = Math.max(5, Math.round(orig * 0.5));
        return {
          ...t,
          originalDuration: orig,
          duration: reduced
        };
      });

      // 3. Add recovery rest break
      uniqueTasks.push({
        id: 'task_recovery_block',
        label: isStressedOrTired ? 'Mindful recovery & breathing break' : 'Physical rest & energy recharge block',
        time: afternoonTime,
        category: 'wellness',
        duration: 15,
        priority: 'high',
        completed: false,
        skipped: false,
        mandatory: true
      });

      feedback = `Because you reported low energy (${energyVal}/10) or feeling ${moodVal.toLowerCase()}, your workload has been simplified: task durations were reduced and a mindful rest break was scheduled.`;
    } else if (energyVal >= 8) {
      status = 'excellent';
      feedback = `High energy detected (${energyVal}/10)! All scheduled daily habit and routine blocks are primed for maximum consistency.`;
    } else {
      feedback = 'Routine scheduled. Normal parameters applied based on your habits and wake/sleep windows.';
    }

    // Apply available time budget constraints
    let totalScheduledMin = 0;
    const finalTasks: RoutineTask[] = [];
    
    for (const t of uniqueTasks) {
      if (totalScheduledMin + t.duration <= maxMinutesAllowed || t.mandatory || t.id.includes('recovery')) {
        finalTasks.push(t);
        totalScheduledMin += t.duration;
      }
    }

    if (maxMinutesAllowed < 120 && feedback.indexOf('simplified') === -1) {
      status = 'simplified';
      feedback = `Free time today is restricted (${maxMinutesAllowed} mins). Routine filtered to prioritize essential habits.`;
    }

    return {
      date,
      checkIn,
      tasks: finalTasks,
      adaptiveFeedback: feedback,
      overallStatus: status
    };
  },

  // Rule-based diagnostic insights
  getSmartInsights: (data: LifeOSData, targetDate: string): string[] => {
    const insights: string[] = [];
    const routines = data.dailyRoutines || {};
    const dates = Object.keys(routines).sort();
    
    if (dates.length === 0 || !data.habits || data.habits.length === 0) {
      return [
        "Welcome! Add your core daily habits to build your personalized tracking routine.",
        "💡 Consistency Tip: Scheduled habits with real reminders build 3x stronger streaks."
      ];
    }

    // 1. Analyze weekly completion rate
    let totalTasksCount = 0;
    let completedTasksCount = 0;
    
    dates.slice(-7).forEach(d => {
      const r = routines[d];
      if (r) {
        totalTasksCount += r.tasks.length;
        completedTasksCount += r.tasks.filter(t => t.completed).length;
      }
    });

    const completionRate = totalTasksCount > 0 
      ? Math.round((completedTasksCount / totalTasksCount) * 100) 
      : 0;

    if (completionRate >= 80) {
      insights.push(`🔥 Completion rate is ${completionRate}% this week! Your routine consistency is operating at peak momentum.`);
    } else if (completionRate > 0 && completionRate < 50) {
      insights.push(`⚠️ Routine completion is currently at ${completionRate}% this week. Try checking in as 'Simplified' on low-energy days to protect your streaks.`);
    } else if (totalTasksCount > 0) {
      insights.push(`📈 Weekly progress: You completed ${completedTasksCount}/${totalTasksCount} scheduled items (${completionRate}%). Keep building momentum.`);
    }

    // 2. Analyze dominant habit category
    const categoryCounts: Record<string, number> = {};
    data.habits.forEach(h => {
      categoryCounts[h.category] = (categoryCounts[h.category] || 0) + 1;
    });
    const topCat = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
    if (topCat) {
      const catName = topCat[0].charAt(0).toUpperCase() + topCat[0].slice(1);
      insights.push(`⚡ Category Focus: Your daily routine is strongest in ${catName} habits (${topCat[1]} active).`);
    }

    // 3. Time preference analyzer
    let morningCompletions = 0;
    let eveningCompletions = 0;
    
    Object.values(routines).forEach(r => {
      r.tasks.forEach(t => {
        if (t.completed) {
          const isMorning = t.time.includes('AM') || t.time === '07:00 AM' || t.time === '08:00 AM';
          if (isMorning) morningCompletions++;
          else eveningCompletions++;
        }
      });
    });

    if (morningCompletions > eveningCompletions + 2) {
      insights.push("⚡ Routine Pattern: Your completion rate peaks in morning slots. Early execution protects against afternoon fatigue.");
    } else if (eveningCompletions > morningCompletions + 2) {
      insights.push("🌙 Routine Pattern: You execute high-focus blocks consistently in the evening. Keep your evening block protected.");
    }

    if (insights.length < 2) {
      insights.push("💡 Tip: Regular daily check-ins calibrate your plan when energy or free time shifts.");
    }

    return insights;
  }
};
