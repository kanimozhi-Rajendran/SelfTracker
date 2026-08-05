// Smart Adaptive Daily Routine Engine for LifeOS
import type { UserAccount } from '../db/dbService';
import type { DailyRoutine, RoutineTask, DailyCheckIn, LifeOSData } from '../db/db';
import { dbService } from '../db/dbService';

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

  // Generate a routine based on onboarding details, active habits, goals, and daily check-in biometrics
  generateRoutine: (userAccount: UserAccount, date: string, checkIn?: DailyCheckIn): DailyRoutine => {
    const data = userAccount.data;
    const onboarding = userAccount.onboarding;
    
    // Fallback onboarding defaults
    const wakeUpStr = onboarding?.personal.wakeUpTime || '07:00 AM';
    const sleepStr = onboarding?.personal.sleepTime || '11:00 PM';
    const initialAvailable = onboarding?.personal.availableTime || 'more_120';
    const occupation = onboarding?.personal.occupation || 'Working Professional';
    
    const { hour: wakeHour, minute: wakeMin } = routineService.parseTime(wakeUpStr);
    
    // Set up standard task slots
    // Morning slot: wake hour + 1
    const morningTime = routineService.formatTime(wakeHour + 1, wakeMin);
    // Afternoon slot: 01:00 PM
    const afternoonTime = '01:00 PM';
    // Evening slot: 06:00 PM
    const eveningTime = '06:00 PM';
    // Night slot: sleep hour - 1 (min 19:00 / 07:00 PM)
    const { hour: sleepHour } = routineService.parseTime(sleepStr);
    const nightTime = routineService.formatTime(Math.max(19, sleepHour - 1), 0);

    const taskPool: RoutineTask[] = [];

    // --- Task Pool Generation ---
    
    // 1. Core Biometric Habits Synchronization
    const activeHabits = data.habits || [];
    
    const meditateHabit = activeHabits.find(h => h.id.includes('meditate'));
    const waterHabit = activeHabits.find(h => h.id.includes('water'));
    const gymHabit = activeHabits.find(h => h.id.includes('gym') || h.id.includes('workout'));
    const dsaHabit = activeHabits.find(h => h.id.includes('dsa') || h.id.includes('algorithms'));
    const financeHabit = activeHabits.find(h => h.id.includes('finance'));

    // Hydration is basic
    taskPool.push({
      id: 'task_h_water',
      label: waterHabit ? waterHabit.label : 'Hydrate: Drink 3L Water',
      time: morningTime,
      category: 'health',
      duration: 10,
      priority: 'high',
      completed: false,
      skipped: false,
      mandatory: true,
      linkedHabitId: waterHabit?.id || 'h_water'
    });

    // Meditation / Wellness
    taskPool.push({
      id: 'task_h_meditate',
      label: meditateHabit ? meditateHabit.label : 'Mindful Breathing Recovery',
      time: nightTime,
      category: 'wellness',
      duration: 15,
      priority: 'low',
      completed: false,
      skipped: false,
      mandatory: false,
      linkedHabitId: meditateHabit?.id || 'h_meditate'
    });

    // Workout / Gym
    taskPool.push({
      id: 'task_h_gym',
      label: gymHabit ? gymHabit.label : 'Workout session (Cardio / Lift)',
      time: afternoonTime,
      category: 'health',
      duration: 45,
      priority: 'medium',
      completed: false,
      skipped: false,
      mandatory: false,
      linkedHabitId: gymHabit?.id || 'h_gym'
    });

    // DSA Practice
    taskPool.push({
      id: 'task_h_dsa',
      label: dsaHabit ? dsaHabit.label : 'DSA coding checklist practice',
      time: eveningTime,
      category: 'learning',
      duration: 60,
      priority: 'high',
      completed: false,
      skipped: false,
      mandatory: true,
      linkedHabitId: dsaHabit?.id || 'h_dsa'
    });

    // Expense Log / Finance
    taskPool.push({
      id: 'task_h_finance',
      label: financeHabit ? financeHabit.label : 'Log daily expenses & save surplus',
      time: nightTime,
      category: 'finance',
      duration: 10,
      priority: 'medium',
      completed: false,
      skipped: false,
      mandatory: true,
      linkedHabitId: financeHabit?.id || 'h_finance'
    });

    // 2. Active Goals checklist Synchronization
    const activeGoals = data.goals || [];
    
    const placementGoal = activeGoals.find(g => g.id.includes('placement'));
    const savingsGoal = activeGoals.find(g => g.id.includes('savings'));
    const runningGoal = activeGoals.find(g => g.id.includes('running'));

    if (placementGoal) {
      taskPool.push({
        id: 'task_g_placement',
        label: `FAANG Placement: Solve system design notes`,
        time: eveningTime,
        category: 'career',
        duration: 45,
        priority: 'high',
        completed: false,
        skipped: false,
        mandatory: true,
        linkedGoalId: placementGoal.id
      });
    }

    if (savingsGoal) {
      taskPool.push({
        id: 'task_g_savings',
        label: `Wealth Compounding: Audit savings surplus`,
        time: nightTime,
        category: 'finance',
        duration: 15,
        priority: 'medium',
        completed: false,
        skipped: false,
        mandatory: false,
        linkedGoalId: savingsGoal.id
      });
    }

    if (runningGoal) {
      taskPool.push({
        id: 'task_g_running',
        label: `Run training block: cardioVO2 increase`,
        time: morningTime,
        category: 'health',
        duration: 30,
        priority: 'low',
        completed: false,
        skipped: false,
        mandatory: false,
        linkedGoalId: runningGoal.id
      });
    }

    // 3. User Type / Occupation Fallbacks (if task pool is small)
    if (taskPool.length < 4) {
      const lowerOcc = occupation.toLowerCase();
      if (lowerOcc.includes('student') || lowerOcc.includes('intern') || lowerOcc.includes('college')) {
        taskPool.push({
          id: 'task_occ_project',
          label: 'Capstone project sandbox development',
          time: afternoonTime,
          category: 'career',
          duration: 60,
          priority: 'high',
          completed: false,
          skipped: false,
          mandatory: true
        });
        taskPool.push({
          id: 'task_occ_english',
          label: 'English language / public writing session',
          time: morningTime,
          category: 'learning',
          duration: 20,
          priority: 'low',
          completed: false,
          skipped: false,
          mandatory: false
        });
      } else if (lowerOcc.includes('professional') || lowerOcc.includes('work') || lowerOcc.includes('engineer')) {
        taskPool.push({
          id: 'task_occ_skill',
          label: 'System Design & tech stack research',
          time: eveningTime,
          category: 'learning',
          duration: 45,
          priority: 'high',
          completed: false,
          skipped: false,
          mandatory: true
        });
        taskPool.push({
          id: 'task_occ_stress',
          label: 'Post-work recovery block & stretch',
          time: nightTime,
          category: 'wellness',
          duration: 20,
          priority: 'low',
          completed: false,
          skipped: false,
          mandatory: false
        });
      } else {
        // generic default tasks
        taskPool.push({
          id: 'task_occ_reading',
          label: 'Read official documentations / papers',
          time: afternoonTime,
          category: 'learning',
          duration: 30,
          priority: 'medium',
          completed: false,
          skipped: false,
          mandatory: false
        });
      }
    }

    // Remove duplicates by label
    const seenLabels = new Set<string>();
    let uniqueTasks = taskPool.filter(t => {
      const labelKey = t.label.toLowerCase().trim();
      if (seenLabels.has(labelKey)) return false;
      seenLabels.add(labelKey);
      return true;
    });

    // --- Adaptive Adjustments based on Check-In Biometrics ---
    let feedback = '';
    let status: DailyRoutine['overallStatus'] = 'normal';
    
    // Available Time bounds mapping (Minutes capacity)
    const timeLimitVal = checkIn ? checkIn.availableTime : initialAvailable;
    let maxMinutesAllowed = 240; // Default: 'more_120'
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

    // Adjust individual tasks depending on biometrics
    if (isStressedOrTired || isLowEnergy) {
      status = 'simplified';
      
      // 1. Keep only high-priority tasks, drop optional low-priority tasks
      uniqueTasks = uniqueTasks.filter(t => t.priority === 'high' || t.mandatory || t.id.includes('water'));
      
      // 2. Reduce durations by 50% (min 5m)
      uniqueTasks = uniqueTasks.map(t => {
        const orig = t.duration;
        const reduced = Math.max(5, Math.round(orig * 0.5));
        return {
          ...t,
          originalDuration: orig,
          duration: reduced
        };
      });

      // 3. Add a recovery task
      uniqueTasks.push({
        id: 'task_recovery_block',
        label: isStressedOrTired ? 'Self-care breathing break & stretch' : 'Energy recovery nap / recovery block',
        time: afternoonTime,
        category: 'wellness',
        duration: 15,
        priority: 'high',
        completed: false,
        skipped: false,
        mandatory: true
      });

      feedback = `Because you selected low energy (${energyVal}/10) or reported feeling ${moodVal.toLowerCase()}, your workload has been simplified: task quantities are reduced, coding/heavy tasks are shortened, and a recovery wellness break has been scheduled to safeguard health parameters.`;
    } else if (energyVal >= 8) {
      status = 'excellent';
      // Append an optional bonus task
      uniqueTasks.push({
        id: 'task_bonus_target',
        label: '🚀 Bonus Vector: Review system design cheat sheet',
        time: eveningTime,
        category: 'learning',
        duration: 30,
        priority: 'low',
        completed: false,
        skipped: false,
        mandatory: false
      });
      feedback = `Energy indices are optimal (${energyVal}/10)! High-cognitive parameters unlocked. A bonus career mastery task has been suggested (optional). Keep up the great velocity.`;
    } else {
      feedback = 'Routine fully synchronized. Normal scheduling vectors applied based on goals, wake-up slots, and target parameters.';
    }

    // Apply strict available time budgets constraint
    let totalScheduledMin = 0;
    const finalTasks: RoutineTask[] = [];
    
    for (const t of uniqueTasks) {
      if (totalScheduledMin + t.duration <= maxMinutesAllowed || t.id.includes('water') || t.id.includes('recovery')) {
        finalTasks.push(t);
        totalScheduledMin += t.duration;
      }
    }

    if (maxMinutesAllowed < 120 && feedback.indexOf('simplified') === -1) {
      status = 'simplified';
      feedback = `Time limits restricted today (free: ${maxMinutesAllowed} mins). Routine filtered: keeping only primary priority goals tasks to respect available time constraints.`;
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
    
    // Calculate completions statistics
    const routines = data.dailyRoutines || {};
    const dates = Object.keys(routines).sort();
    
    if (dates.length === 0) {
      return [
        "Welcome! Complete your daily check-in to compile your first smart adaptive daily routine list.",
        "💡 Rule-based target: Water intake is logged. Drink another 1.5L to compound health points."
      ];
    }

    // 1. Analyze 7 days consistency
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
      insights.push(`🔥 Completion index is ${completionRate}% this week! Your Digital Twin consistency indices are operating at maximum velocity.`);
    } else if (completionRate > 0 && completionRate < 50) {
      insights.push(`⚠️ Routine completion is currently at ${completionRate}% this week. We recommend checking 'Simplified' templates on low-energy check-ins to rebuild streaks.`);
    } else if (totalTasksCount > 0) {
      insights.push(`📈 Consistency check: You completed ${completedTasksCount}/${totalTasksCount} tasks (${completionRate}%) this week. Stable progress.`);
    }

    // 2. Analyze skip reasons / long tasks skips
    let longTasksCount = 0;
    let longTasksSkipped = 0;
    
    Object.values(routines).forEach(r => {
      r.tasks.forEach(t => {
        if (t.duration >= 60) {
          longTasksCount++;
          if (t.skipped) longTasksSkipped++;
        }
      });
    });

    if (longTasksCount > 2 && (longTasksSkipped / longTasksCount) > 0.4) {
      insights.push("💡 Optimization diagnostic: You frequently skip coding/study sessions longer than 60 minutes. Try dividing long blocks into two shorter 30-minute sessions.");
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

    if (morningCompletions > eveningCompletions + 3) {
      insights.push("⚡ Learning patterns analyze: Your task completion rate spikes in morning slots. We have aligned SDE placement targets to early slots.");
    } else if (eveningCompletions > morningCompletions + 3) {
      insights.push("🌙 Behavioral patterns analyze: You usually complete high-concentration study blocks in the evening. Workloads are scheduled to peak at 6:00 PM.");
    }

    // Fallback default suggestions
    if (insights.length < 2) {
      insights.push("💡 Consistency Tip: Logging water intake immediately after waking up keeps your health score stabilized.");
      insights.push("💡 Growth Tip: Connect your OpenAI API key in Settings to trigger clinical life coach summaries.");
    }

    return insights;
  }
};
