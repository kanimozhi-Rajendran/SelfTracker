import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Zap, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight, 
  HelpCircle,
  AlertTriangle,
  Sparkles,
  Play,
  Check,
  Trash2,
  Plus,
  X,
  AlertCircle,
  BellRing
} from 'lucide-react';
import type { LifeOSData, DailyRoutine, RoutineTask, DailyCheckIn } from '../db/db';
import { calculateLifeScore } from '../db/db';
import { dbService, isStudentPersona } from '../db/dbService';
import { routineService } from '../services/routineService';
import { reminderService } from '../services/reminderService';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface DashboardProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  setActiveTab: (tab: string) => void;
  awardXp: (xp: number, message: string) => void;
  lang: Language;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, setData, setActiveTab, awardXp, lang }) => {
  const score = calculateLifeScore(data);
  const today = new Date().toISOString().split('T')[0];
  const account = dbService.getCurrentUserAccount();

  // Notification and Permission states
  const [permissionState, setPermissionState] = useState<NotificationPermission>(reminderService.getPermission());
  const [showNotificationBanner, setShowNotificationBanner] = useState<boolean>(() => {
    return reminderService.isSupported() && reminderService.getPermission() === 'default' && data.habits.length > 0;
  });

  // Initialize dailyRoutines schema if missing (for legacy databases)
  useEffect(() => {
    if (data && !data.dailyRoutines) {
      setData({
        ...data,
        dailyRoutines: {}
      });
    }
  }, [data, setData]);

  // Periodic Reminder Scanner (every 30 seconds)
  useEffect(() => {
    if (!data) return;

    // Run scanner
    reminderService.scanReminders(
      data,
      today,
      (title) => {
        awardXp(10, `Reminder: ${title}`);
      },
      (missedTask) => {
        const updated = { ...data };
        const routine = updated.dailyRoutines?.[today];
        if (routine) {
          const tk = routine.tasks.find(x => x.id === missedTask.id);
          if (tk && !tk.missed) {
            tk.missed = true;
            setData(updated);
          }
        }
      }
    );

    const interval = setInterval(() => {
      reminderService.scanReminders(data, today, undefined, (missedTask) => {
        const updated = { ...data };
        const routine = updated.dailyRoutines?.[today];
        if (routine) {
          const tk = routine.tasks.find(x => x.id === missedTask.id);
          if (tk && !tk.missed) {
            tk.missed = true;
            setData(updated);
          }
        }
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [data, today, awardXp, setData]);

  const todayLog = data.dailyLogs[today] || {
    date: today,
    waterIntake: 0,
    sleepHours: 7,
    workoutMinutes: 0,
    mood: 'Neutral',
    energy: 6,
    habitsCompleted: []
  };

  // State for Check-In inputs
  const [mood, setCheckInMood] = useState<DailyCheckIn['mood']>('Neutral');
  const [energy, setCheckInEnergy] = useState<number>(6);
  const [availableTime, setCheckInAvailableTime] = useState<DailyCheckIn['availableTime']>('more_120');

  // Modal / overlay states
  const [showAddCustomTask, setShowAddCustomTask] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customTime, setCustomTime] = useState('08:00 AM');
  const [customCategory, setCustomCategory] = useState<RoutineTask['category']>('personal');
  const [customDuration, setCustomDuration] = useState(20);
  const [customPriority, setCustomPriority] = useState<RoutineTask['priority']>('medium');
  const [customMandatory, setCustomMandatory] = useState(false);

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  
  const [skipTaskTarget, setSkipTaskTarget] = useState<RoutineTask | null>(null);
  const [skipReason, setSkipReason] = useState('');
  
  const [rescheduleTaskTarget, setRescheduleTaskTarget] = useState<RoutineTask | null>(null);

  // Sync check-in states from DB on load
  useEffect(() => {
    if (data?.dailyRoutines?.[today]?.checkIn) {
      const ci = data.dailyRoutines[today].checkIn;
      if (ci) {
        setCheckInMood(ci.mood);
        setCheckInEnergy(ci.energy);
        setCheckInAvailableTime(ci.availableTime);
      }
    }
  }, [data, today]);

  // Automatically generate baseline routine if missing
  useEffect(() => {
    if (account && data && data.dailyRoutines && !data.dailyRoutines[today]) {
      const baseline = routineService.generateRoutine(account, today);
      const updated = { ...data };
      if (!updated.dailyRoutines) updated.dailyRoutines = {};
      updated.dailyRoutines[today] = baseline;
      setData(updated);
    }
  }, [account, data, today]);

  const activeRoutine: DailyRoutine | undefined = data?.dailyRoutines?.[today];
  const routineTasks = activeRoutine?.tasks || [];
  
  const completedCount = routineTasks.filter(tk => tk.completed).length;
  const totalCount = routineTasks.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Greeting
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return t('dashboard.greeting_morning', lang);
    if (hrs < 18) return t('dashboard.greeting_afternoon', lang);
    return t('dashboard.greeting_evening', lang);
  };

  // Submit daily check-in
  const handleCheckInSubmit = () => {
    if (!account) return;
    const checkInObj: DailyCheckIn = {
      date: today,
      mood,
      energy,
      availableTime
    };

    const newRoutine = routineService.generateRoutine(account, today, checkInObj);
    const updated = { ...data };
    if (!updated.dailyRoutines) updated.dailyRoutines = {};
    updated.dailyRoutines[today] = newRoutine;

    // Sync biometrics check-in mood and energy values to dailyLogs as well
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog, mood, energy };
    } else {
      updated.dailyLogs[today].mood = mood;
      updated.dailyLogs[today].energy = energy;
    }

    setData(updated);
    awardXp(80, `Logged Daily Check-In: Mood is ${mood}, Energy is ${energy}/10.`);
  };

  // Reset check-in
  const handleCheckInReset = () => {
    if (!account) return;
    const updated = { ...data };
    if (updated.dailyRoutines?.[today]) {
      delete updated.dailyRoutines[today].checkIn;
      // Regenerate baseline
      updated.dailyRoutines[today] = routineService.generateRoutine(account, today);
      setData(updated);
    }
  };

  // Task Completion
  const handleTaskComplete = (taskId: string) => {
    if (!activeRoutine) return;
    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (!routine) return;

    const task = routine.tasks.find(tk => tk.id === taskId);
    if (!task) return;

    const newCompleted = !task.completed;
    task.completed = newCompleted;
    task.status = newCompleted ? 'done' : 'todo';
    if (newCompleted) {
      task.skipped = false;
      task.skipReason = undefined;
    }

    // Sync with corresponding Habit
    if (task.linkedHabitId) {
      const habit = updated.habits.find(h => h.id === task.linkedHabitId);
      if (habit) {
        if (!updated.dailyLogs[today]) {
          updated.dailyLogs[today] = { ...todayLog };
        }
        const log = updated.dailyLogs[today];
        const hIdx = log.habitsCompleted.indexOf(habit.id);
        
        if (newCompleted) {
          if (hIdx === -1) {
            log.habitsCompleted.push(habit.id);
            habit.streak += 1;
            if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
            if (!habit.history.includes(today)) habit.history.push(today);
            awardXp(50, `Completed Linked Routine Habit: ${habit.label}`);
          }
        } else {
          if (hIdx > -1) {
            log.habitsCompleted.splice(hIdx, 1);
            habit.streak = Math.max(0, habit.streak - 1);
            const histIdx = habit.history.indexOf(today);
            if (histIdx > -1) habit.history.splice(histIdx, 1);
          }
        }
      }
    }

    // Sync with corresponding Goal Milestones
    if (task.linkedGoalId && newCompleted) {
      const goal = updated.goals.find(g => g.id === task.linkedGoalId);
      if (goal) {
        const firstIncomplete = goal.milestones.find(m => !m.completed);
        if (firstIncomplete) {
          firstIncomplete.completed = true;
          // Re-calculate progress
          const comp = goal.milestones.filter(m => m.completed).length;
          goal.progress = Math.round((comp / goal.milestones.length) * 100);
          goal.successProbability = Math.min(98, 50 + Math.round((comp / goal.milestones.length) * 45));
          awardXp(80, `Goal milestone updated: ${firstIncomplete.label}`);
        }
      }
    }

    if (!task.linkedHabitId && newCompleted) {
      awardXp(50, `Completed task: ${task.label}`);
    }

    setData(updated);
  };

  // Task Start
  const handleTaskStart = (taskId: string) => {
    setActiveTaskId(taskId);
    awardXp(10, "Daily Routine task timer started!");
  };

  // Task Reschedule Time slots / tomorrow
  const handleTaskReschedule = (taskId: string, target: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'tomorrow') => {
    if (!activeRoutine) return;
    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (!routine) return;

    const tIdx = routine.tasks.findIndex(tk => tk.id === taskId);
    if (tIdx === -1) return;

    const task = routine.tasks[tIdx];

    if (target === 'tomorrow') {
      const tomorrowDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      if (!updated.dailyRoutines) updated.dailyRoutines = {};
      if (!updated.dailyRoutines[tomorrowDate]) {
        // Initialize tomorrow's routine first
        updated.dailyRoutines[tomorrowDate] = routineService.generateRoutine(account!, tomorrowDate);
      }
      
      const tomorrowRoutine = updated.dailyRoutines[tomorrowDate];
      tomorrowRoutine.tasks.push({
        ...task,
        id: `task_resched_${Date.now()}`,
        completed: false,
        skipped: false,
        rescheduled: true
      });

      // Remove from today
      routine.tasks.splice(tIdx, 1);
      setData(updated);
      awardXp(20, `Rescheduled task to tomorrow: ${task.label}`);
    } else {
      // Shift slot today
      let formattedTime = '08:00 AM';
      if (target === 'Afternoon') formattedTime = '01:00 PM';
      else if (target === 'Evening') formattedTime = '06:00 PM';
      else if (target === 'Night') formattedTime = '09:00 PM';

      task.time = formattedTime;
      task.rescheduled = true;
      setData(updated);
      awardXp(10, `Shifted task to ${target}: ${task.label}`);
    }

    setRescheduleTaskTarget(null);
  };

  // Task skipping
  const handleTaskSkip = () => {
    if (!activeRoutine || !skipTaskTarget) return;
    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (!routine) return;

    const task = routine.tasks.find(tk => tk.id === skipTaskTarget.id);
    if (!task) return;

    task.skipped = true;
    task.completed = false;
    task.skipReason = skipReason || 'Skipped';
    
    setData(updated);
    awardXp(15, `Skipped task: ${task.label}. Reason: ${task.skipReason}`);
    setSkipTaskTarget(null);
    setSkipReason('');
  };

  // Task workload reduction
  const handleTaskReduce = (taskId: string) => {
    if (!activeRoutine) return;
    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (!routine) return;

    const task = routine.tasks.find(tk => tk.id === taskId);
    if (!task) return;

    task.originalDuration = task.duration;
    task.duration = Math.max(5, Math.round(task.duration * 0.5));

    setData(updated);
    awardXp(20, `Reduced task workload duration by 50%: ${task.label}`);
  };

  // Snooze routine task (+10 mins)
  const handleTaskSnooze = (taskId: string, minutes = 10) => {
    if (!activeRoutine) return;
    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (!routine) return;

    const task = routine.tasks.find(tk => tk.id === taskId);
    if (!task) return;

    const snoozeDate = new Date(Date.now() + minutes * 60 * 1000);
    task.snoozedUntil = snoozeDate.toISOString();
    task.missed = false;

    // Schedule notification via reminderService / SW
    reminderService.scheduleWithTrigger(
      `[Snoozed] ⏰ ${task.label}`,
      snoozeDate,
      { body: `Snoozed task reminder is due now (${task.time})`, tag: `snooze-${task.id}` }
    );

    setData(updated);
    awardXp(5, `Snoozed '${task.label}' by ${minutes} minutes.`);
  };

  // Request browser notification permission
  const handleEnableNotifications = async () => {
    const res = await reminderService.requestPermission();
    setPermissionState(res);
    setShowNotificationBanner(false);
    if (res === 'granted') {
      reminderService.sendNotification('🔔 LifeOS Reminders Enabled', {
        body: 'Real browser alerts are now active for your routine tasks and habits.'
      });
      awardXp(30, 'Activated real browser reminders!');
    }
  };

  // Custom task adds
  const handleAddCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLabel.trim() || !activeRoutine) return;

    const newTask: RoutineTask = {
      id: `task_custom_${Date.now()}`,
      label: customLabel.trim(),
      title: customLabel.trim(),
      time: customTime,
      category: customCategory,
      duration: customDuration,
      priority: customPriority,
      completed: false,
      status: 'todo',
      skipped: false,
      mandatory: customMandatory,
      dueDate: today,
      labels: [],
      subtasks: [],
      xpReward: customPriority === 'high' ? 50 : customPriority === 'medium' ? 30 : 15
    };

    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (routine) {
      routine.tasks.push(newTask);
      setData(updated);
      awardXp(40, `Added custom routine task: ${customLabel}`);
    }

    // Reset fields
    setCustomLabel('');
    setCustomDuration(20);
    setCustomMandatory(false);
    setShowAddCustomTask(false);
  };

  // Task deletes
  const handleDeleteTask = (taskId: string) => {
    if (!activeRoutine) return;
    const updated = { ...data };
    const routine = updated.dailyRoutines?.[today];
    if (!routine) return;

    routine.tasks = routine.tasks.filter(tk => tk.id !== taskId);
    setData(updated);
    awardXp(10, 'Routine task deleted.');
  };

  // Habits checklists
  const toggleHabit = (habitId: string) => {
    const updated = { ...data };
    const log = updated.dailyLogs[today] || { ...todayLog };
    const index = log.habitsCompleted.indexOf(habitId);
    
    const habit = updated.habits.find(h => h.id === habitId);
    if (!habit) return;

    const newCompleted = index === -1;

    if (!newCompleted) {
      log.habitsCompleted.splice(index, 1);
      habit.streak = Math.max(0, habit.streak - 1);
      const histIdx = habit.history.indexOf(today);
      if (histIdx > -1) habit.history.splice(histIdx, 1);
    } else {
      log.habitsCompleted.push(habitId);
      habit.streak += 1;
      if (habit.streak > habit.bestStreak) {
        habit.bestStreak = habit.streak;
      }
      if (!habit.history.includes(today)) {
        habit.history.push(today);
      }
      awardXp(50, `Completed Habit: ${habit.label}`);
    }

    // Synchronize to routine task if matched
    const routine = updated.dailyRoutines?.[today];
    if (routine) {
      const task = routine.tasks.find(tk => tk.linkedHabitId === habitId);
      if (task) {
        task.completed = newCompleted;
        if (newCompleted) {
          task.skipped = false;
          task.skipReason = undefined;
        }
      }
    }

    updated.dailyLogs[today] = log;
    setData(updated);
  };

  const handleMoodSelect = (m: 'Excellent' | 'Good' | 'Neutral' | 'Tired' | 'Stressed') => {
    const updated = { ...data };
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog, mood: m };
    } else {
      updated.dailyLogs[today].mood = m;
    }
    setData(updated);
    awardXp(10, `Logged mood as ${m}`);
  };

  const handleEnergyChange = (val: number) => {
    const updated = { ...data };
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog, energy: val };
    } else {
      updated.dailyLogs[today].energy = val;
    }
    setData(updated);
  };

  const activeGoals = data.goals.slice(0, 2);

  const [aiBriefing, setAiBriefing] = useState<string>('');
  const [loadingBrief, setLoadingBrief] = useState(false);

  useEffect(() => {
    const loadBrief = async () => {
      if (!account) return;
      const aiConfig = dbService.getActiveAiConfig();
      if (aiConfig.key) {
        setLoadingBrief(true);
        try {
          const { aiService } = await import('../services/aiService');
          const systemPrompt = "You are a cybernetic LifeOS digital twin. Output a motivating, brief 3-sentence daily briefing summarizing their status, goals, and wellness.";
          const userPrompt = `Name: ${account.name}, Onboarding: ${JSON.stringify(account.onboarding)}, Habits: ${JSON.stringify(data.habits)}, Goals: ${JSON.stringify(data.goals)}`;
          const brief = await aiService.callAi(systemPrompt, userPrompt, aiConfig);
          setAiBriefing(brief);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingBrief(false);
        }
      }
    };
    loadBrief();
  }, [data]);

  // Compute dynamic personalized focus line
  const getTodayFocus = () => {
    // 1. If user has a custom goal, show it verbatim
    if (data.goals && data.goals.length > 0 && data.goals[0].label) {
      return data.goals[0].label;
    }
    if (account?.onboarding?.goals?.career && account.onboarding.goals.career.trim()) {
      return account.onboarding.goals.career.trim();
    }
    // 2. Otherwise compute from user's most active habit category
    if (data.habits && data.habits.length > 0) {
      const categoryCounts: Record<string, number> = {};
      data.habits.forEach(h => {
        categoryCounts[h.category] = (categoryCounts[h.category] || 0) + 1;
      });
      const topCat = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
      if (topCat) {
        switch (topCat[0]) {
          case 'health': return 'Building your daily physical & health foundation';
          case 'learning': return 'Advancing your daily knowledge & skill mastery';
          case 'wellness': return 'Maintaining mental clarity & daily mindfulness';
          case 'finance': return 'Optimizing daily financial discipline & awareness';
          case 'productivity': return 'Executing high-impact daily priorities';
          default: return 'Building your daily routine consistency';
        }
      }
    }
    // 3. Fallback prompt state
    return t('dashboard.add_goal_prompt', lang);
  };

  const getAiBriefingFallback = () => {
    if (aiBriefing) return aiBriefing;
    if (!account || !account.onboarding) {
      return "Welcome back! Your routine tracker is tracking your daily metrics. Log your mood, habits, and tasks to synthesize dynamic daily recommendations.";
    }
    const { personal, goals, health } = account.onboarding;
    const goalText = goals.career ? `Your current primary focus is: "${goals.career}". ` : '';
    const habitCount = data.habits.length;
    return `Welcome back, ${account.name}. Operating in ${personal.country || 'Global'} with ${habitCount} active habit${habitCount === 1 ? '' : 's'}. ${goalText}Today's activity index is set to ${health.activityLevel}. Focus on your scheduled routines and maintain consistent sleep timing to sustain high daily energy.`;
  };

  const recommendations = [
    {
      id: 'rec1',
      text: data.habits.length > 0 
        ? `Completing "${data.habits[0].label}" today maintains your consistency streak.`
        : "Add your first habit in the Habits tab to start building daily streaks.",
      type: 'priority',
      badge: 'Habit Consistency'
    },
    {
      id: 'rec2',
      text: todayLog.waterIntake > 0 
        ? `Hydration logged at ${todayLog.waterIntake}ml. Keep sipping throughout the day to meet your goal.`
        : "Hydration tip: Log a glass of water to kickstart your daily metabolic energy.",
      type: 'warning',
      badge: 'Hydration'
    },
    {
      id: 'rec3',
      text: todayLog.mood === 'Stressed' || todayLog.mood === 'Tired'
        ? "Rest recovery active: take a 10-minute quiet stretch or breathing break today."
        : "Consistency compounder: reviewing and ticking off tasks builds measurable momentum.",
      type: 'info',
      badge: 'Wellness'
    }
  ];

  // Dynamic Subtitle Narrative based on time, streak, and mood
  const getSubtitleNarrative = () => {
    const maxStreak = data.habits.reduce((acc, h) => Math.max(acc, h.streak), 0);
    if (activeRoutine?.overallStatus === 'simplified') {
      return "Your schedule was simplified today to match your bio-parameters and protect your energy.";
    }
    if (activeRoutine?.overallStatus === 'excellent') {
      return "High energy mode active — prime window for deep focus and consistency.";
    }
    if (maxStreak >= 5) {
      return `🔥 ${maxStreak} day streak active! Your daily momentum is compounding strongly.`;
    }
    if (todayLog.mood === 'Stressed' || todayLog.mood === 'Tired') {
      return "Take today one routine block at a time. Prioritize steady pacing and recovery.";
    }
    return "Your daily habits and schedule are synchronized and ready.";
  };

  // Compile Smart Insights
  const todayInsights = routineService.getSmartInsights(data, today);

  const getCategoryColor = (cat: RoutineTask['category']) => {
    switch (cat) {
      case 'health': return 'var(--accent)';
      case 'learning': return 'var(--secondary)';
      case 'career': return 'var(--primary)';
      case 'finance': return 'var(--success)';
      case 'wellness': return '#f59e0b';
      default: return 'var(--text-muted)';
    }
  };

  // Compute notifications denied flag
  const notificationsDenied = permissionState === 'denied' || data.settings?.reminders?.enabled === false;

  // Compute Missed Routine Tasks (past scheduled time, incomplete, not skipped, not snoozed)
  // If notifications are denied, hide missed section entirely
  const nowMs = Date.now();
  const missedRoutineTasks = notificationsDenied ? [] : routineTasks.filter(tk => {
    if (tk.completed || tk.skipped) return false;
    if (tk.snoozedUntil && new Date(tk.snoozedUntil).getTime() > nowMs) return false;
    if (!tk.time) return false;
    const targetDate = reminderService.parseTimeToDate(tk.time, new Date());
    return nowMs > targetDate.getTime() + 15 * 60 * 1000;
  });

  return (
    <div>
      {/* Top Banner Greeting */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>
            {getGreeting()}, <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{data.user.name}</span> 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            {getSubtitleNarrative()}
          </p>
        </div>
        <div className="glass-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Flame color="#ef4444" fill="#ef4444" size={20} />
          <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
            {t('dashboard.streak_label', lang, { n: data.habits.reduce((acc, h) => Math.max(acc, h.streak), 0) })}
          </span>
        </div>
      </div>

      {/* Gentle Notification Permission Banner — only when permission is 'default' */}
      {showNotificationBanner && permissionState === 'default' && !notificationsDenied && (
        <div style={{
          padding: '14px 20px',
          background: 'rgba(139, 92, 246, 0.1)',
          border: '1px solid rgba(139, 92, 246, 0.3)',
          borderRadius: '14px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '8px',
              background: 'rgba(139, 92, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <BellRing size={18} color="var(--secondary)" />
            </div>
            <div>
              <strong style={{ fontSize: '0.925rem', color: '#fff', display: 'block' }}>
                {t('dashboard.enable_reminders_title', lang)}
              </strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>
                {t('dashboard.enable_reminders_body', lang)}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={handleEnableNotifications} 
              className="btn btn-primary" 
              style={{ padding: '7px 16px', fontSize: '0.825rem' }}
            >
              {t('dashboard.enable_notifications_btn', lang)}
            </button>
            <button 
              onClick={() => setShowNotificationBanner(false)} 
              className="btn btn-secondary" 
              style={{ padding: '7px 12px', fontSize: '0.825rem' }}
            >
              {t('dashboard.dismiss', lang)}
            </button>
          </div>
        </div>
      )}

      {/* ==================== SMART DAILY PLAN SECTION ==================== */}
      <div className="glass-card pulse-glow-purple" style={{ padding: '24px', marginBottom: '32px', border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139, 92, 246, 0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles color="var(--secondary)" size={24} />
              {t('dashboard.smart_plan_title', lang)}
            </h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
              {t('dashboard.todays_focus', lang)} <strong style={{ color: 'var(--secondary)' }}>{getTodayFocus()}</strong>
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => setShowAddCustomTask(true)} style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
              <Plus size={16} /> {t('dashboard.add_custom_task', lang)}
            </button>
          </div>
        </div>

        {/* Check-In Form Header */}
        <div style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '12px', marginBottom: '24px' }}>
          {activeRoutine?.checkIn ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>
                  {t('dashboard.bio_plan_synced', lang)}
                </span>
                <span style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600 }}>
                  {t('dashboard.mood_label', lang)}: {activeRoutine.checkIn.mood === 'Excellent' ? '🌟 Excellent' : activeRoutine.checkIn.mood === 'Good' ? '😊 Good' : activeRoutine.checkIn.mood === 'Neutral' ? '😐 Neutral' : activeRoutine.checkIn.mood === 'Tired' ? '🥱 Tired' : '🤯 Stressed'} | 
                  {t('dashboard.energy_label', lang)}: {activeRoutine.checkIn.energy}/10 | 
                  {t('dashboard.available_time_label', lang)}: {activeRoutine.checkIn.availableTime === 'less_30' ? t('dashboard.time_lt30', lang) : activeRoutine.checkIn.availableTime === '30_60' ? t('dashboard.time_30_60', lang) : activeRoutine.checkIn.availableTime === '60_120' ? t('dashboard.time_1_2h', lang) : t('dashboard.time_gt2h', lang)}
                </span>
                {activeRoutine.adaptiveFeedback && (
                  <p style={{ fontSize: '0.825rem', color: 'var(--accent)', marginTop: '6px', fontStyle: 'italic', lineHeight: 1.4 }}>
                    {activeRoutine.adaptiveFeedback}
                  </p>
                )}
              </div>
              <button onClick={handleCheckInReset} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                {t('dashboard.recheck_btn', lang)}
              </button>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '12px', color: 'var(--text-main)' }}>
                {t('dashboard.checkin_prompt', lang)}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                  
                  {/* Mood icons selection */}
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                      {t('dashboard.mood_label', lang)}
                    </span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {(['Stressed', 'Tired', 'Neutral', 'Good', 'Excellent'] as const).map(m => {
                        const isSel = mood === m;
                        const emoji = m === 'Excellent' ? '🌟' : m === 'Good' ? '😊' : m === 'Neutral' ? '😐' : m === 'Tired' ? '🥱' : '🤯';
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setCheckInMood(m)}
                            className="glass-card"
                            style={{ padding: '6px 10px', fontSize: '0.9rem', background: isSel ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.01)', borderColor: isSel ? 'var(--secondary)' : 'var(--border-color)', cursor: 'pointer' }}
                            title={m}
                          >
                            {emoji} <span style={{ fontSize: '0.7rem', display: 'none' }}>{m}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Energy slider */}
                  <div style={{ flex: 1, minWidth: '150px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <span>{t('dashboard.energy_label', lang)}</span>
                      <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{energy}/10</span>
                    </div>
                    <input 
                      type="range" min="1" max="10" 
                      value={energy} 
                      onChange={e => setCheckInEnergy(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--accent)', height: '4px' }}
                    />
                  </div>

                  {/* Available time selection */}
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                      {t('dashboard.available_time_label', lang)}
                    </span>
                    <select
                      value={availableTime}
                      onChange={e => setCheckInAvailableTime(e.target.value as any)}
                      className="input-field"
                      style={{ padding: '6px 12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem' }}
                    >
                      <option value="less_30">{t('dashboard.time_lt30', lang)}</option>
                      <option value="30_60">{t('dashboard.time_30_60', lang)}</option>
                      <option value="60_120">{t('dashboard.time_1_2h', lang)}</option>
                      <option value="more_120">{t('dashboard.time_gt2h', lang)}</option>
                    </select>
                  </div>

                </div>
                <button onClick={handleCheckInSubmit} className="btn btn-primary" style={{ width: '100%', padding: '10px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                  {t('dashboard.sync_bio_btn', lang)}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ==================== MISSED TODAY ALERT SECTION ==================== */}
        {missedRoutineTasks.length > 0 && (
          <div 
            className="glass-card" 
            style={{ 
              borderLeft: '4px solid var(--danger)', 
              background: 'rgba(239, 68, 68, 0.04)', 
              borderColor: 'rgba(239, 68, 68, 0.25)',
              marginBottom: '24px', 
              padding: '18px 20px' 
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle color="var(--danger)" size={20} />
                <h3 style={{ color: 'var(--danger)', fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>
                  {t('dashboard.missed_today_title', lang, { n: missedRoutineTasks.length })}
                </h3>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {t('dashboard.missed_today_sub', lang)}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {missedRoutineTasks.map((task) => (
                <div 
                  key={task.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '12px 16px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    borderRadius: '10px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', color: '#fca5a5', fontWeight: 600 }}>
                        ⏰ {t('dashboard.was_scheduled', lang, { t: task.time })}
                      </span>
                      <span className={`pill pill-${task.category}`} style={{ fontSize: '0.65rem' }}>
                        {task.category}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>
                      {task.label}
                    </h4>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button 
                      onClick={() => handleTaskComplete(task.id)} 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem', color: 'var(--success)', borderColor: 'rgba(16, 185, 129, 0.3)' }}
                    >
                      <Check size={12} /> {t('dashboard.mark_done', lang)}
                    </button>
                    <button 
                      onClick={() => handleTaskSnooze(task.id, 10)} 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                    >
                      💤 {t('dashboard.snooze_10m', lang)}
                    </button>
                    <button 
                      onClick={() => setRescheduleTaskTarget(task)} 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                    >
                      {t('dashboard.reschedule', lang)}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress indicators ratio */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
            <span>{t('dashboard.plan_completion', lang)}</span>
            <span>{t('dashboard.tasks_completed', lang, { done: completedCount, total: totalCount, pct: progressPercent })}</span>
          </div>
          <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '4px', transition: 'width 0.4s ease' }}></div>
          </div>
        </div>

        {/* Tasks list cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {routineTasks.map((task) => {
            const isCompleted = task.completed;
            const isSkipped = task.skipped;
            const isStarted = activeTaskId === task.id;
            const catColor = getCategoryColor(task.category);

            return (
              <div 
                key={task.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  padding: '14px 18px',
                  borderRadius: '12px',
                  background: isCompleted ? 'rgba(16,185,129,0.05)' : isSkipped ? 'rgba(255,255,255,0.01)' : isStarted ? 'rgba(59,130,246,0.06)' : 'rgba(255,255,255,0.02)',
                  border: '1px solid',
                  borderColor: isCompleted ? 'rgba(16,185,129,0.2)' : isStarted ? 'rgba(59,130,246,0.3)' : 'var(--border-color)',
                  opacity: isSkipped ? 0.6 : 1,
                  transition: 'var(--transition)'
                }}
              >
                {/* Left block: checkbox & titles */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '280px' }}>
                  <button
                    type="button"
                    onClick={() => handleTaskComplete(task.id)}
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '6px',
                      border: '2px solid',
                      borderColor: isCompleted ? 'var(--success)' : 'var(--text-sub)',
                      background: isCompleted ? 'var(--success)' : 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#fff',
                      transition: 'var(--transition)',
                      padding: 0
                    }}
                  >
                    {isCompleted && <Check size={14} strokeWidth={3} />}
                  </button>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>⏱️ {task.time}</span>
                      <span style={{ fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px', background: `${catColor}15`, color: catColor }}>
                        {task.category}
                      </span>
                      {task.mandatory ? (
                        <span style={{ fontSize: '0.65rem', padding: '1px 4px', borderRadius: '3px', background: 'rgba(239,68,68,0.12)', color: 'var(--danger)' }}>
                          {t('dashboard.core_tag', lang)}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.65rem', padding: '1px 4px', borderRadius: '3px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                          {t('dashboard.optional_tag', lang)}
                        </span>
                      )}
                      {task.rescheduled && (
                        <span style={{ fontSize: '0.65rem', padding: '1px 4px', borderRadius: '3px', background: 'rgba(245,158,11,0.12)', color: 'var(--warning)' }}>
                          {t('dashboard.shifted_tag', lang)}
                        </span>
                      )}
                    </div>
                    <h4 style={{
                      fontSize: '0.975rem',
                      fontWeight: 700,
                      marginTop: '4px',
                      color: isCompleted ? 'var(--text-muted)' : '#fff',
                      textDecoration: isCompleted ? 'line-through' : 'none'
                    }}>
                      {task.label}
                    </h4>
                    <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      <span>{t('dashboard.duration_label', lang, { n: task.duration })} {task.originalDuration ? `(was ${task.originalDuration}m)` : ''}</span>
                      <span>{t('dashboard.priority_label', lang)} <strong style={{ color: task.priority === 'high' ? 'var(--danger)' : task.priority === 'medium' ? 'var(--warning)' : 'var(--primary)' }}>{task.priority}</strong></span>
                      {isSkipped && <span style={{ color: 'var(--warning)' }}>{t('dashboard.skipped_reason', lang, { reason: task.skipReason || '' })}</span>}
                    </div>
                  </div>
                </div>

                {/* Right block: action buttons list */}
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {!isCompleted && !isSkipped && (
                    <>
                      {!isStarted ? (
                        <button onClick={() => handleTaskStart(task.id)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem', borderColor: 'rgba(59,130,246,0.3)', color: '#93c5fd' }}>
                          <Play size={12} fill="#93c5fd" /> {t('dashboard.start_btn', lang)}
                        </button>
                      ) : (
                        <span className="pill" style={{ background: 'rgba(59,130,246,0.12)', color: 'var(--primary)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--primary)', display: 'inline-block', animation: 'pulse 1s infinite' }}></span> {t('dashboard.running', lang)}
                        </span>
                      )}
                      
                      <button onClick={() => handleTaskSnooze(task.id, 10)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }} title="Remind again in 10 minutes">
                        💤 {t('dashboard.snooze_btn', lang)}
                      </button>

                      <button onClick={() => setRescheduleTaskTarget(task)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
                        {t('dashboard.reschedule', lang)}
                      </button>

                      {task.duration > 5 && (
                        <button onClick={() => handleTaskReduce(task.id)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }} title="Reduce duration by 50%">
                          {t('dashboard.reduce_btn', lang)}
                        </button>
                      )}

                      <button onClick={() => setSkipTaskTarget(task)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem', color: '#fca5a5' }}>
                        {t('dashboard.skip_btn', lang)}
                      </button>
                    </>
                  )}

                  {isSkipped && (
                    <button onClick={() => handleTaskComplete(task.id)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '0.75rem' }}>
                      {t('dashboard.restore_btn', lang)}
                    </button>
                  )}

                  <button onClick={() => handleDeleteTask(task.id)} style={{ background: 'none', border: 'none', color: 'var(--text-sub)', cursor: 'pointer', padding: '6px' }} title="Delete task">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}

          {!routineTasks.length && (
            <div style={{ textAlign: 'center', padding: '30px', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-muted)' }}>
              <span>{t('dashboard.no_tasks_today', lang)}</span>
            </div>
          )}
        </div>
      </div>

      {/* ==================== ADD CUSTOM TASK OVERLAY MODAL ==================== */}
      {showAddCustomTask && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="glass-card" style={{ width: '420px', border: '1px solid var(--border-color-hover)', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{t('dashboard.create_task_title', lang)}</h3>
              <button onClick={() => setShowAddCustomTask(false)} style={{ background: 'none', border: 'none', color: 'var(--text-sub)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddCustomTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  {t('dashboard.task_label', lang)}
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder={t('dashboard.task_label_placeholder', lang)}
                  value={customLabel}
                  onChange={e => setCustomLabel(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    {t('dashboard.category_label', lang)}
                  </label>
                  <select 
                    value={customCategory} 
                    onChange={e => setCustomCategory(e.target.value as any)}
                    className="form-input"
                  >
                    <option value="personal">Personal</option>
                    <option value="learning">Learning</option>
                    <option value="career">Career</option>
                    <option value="health">Health</option>
                    <option value="finance">Finance</option>
                    <option value="wellness">Mental Wellness</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    {t('dashboard.time_slot', lang)}
                  </label>
                  <input 
                    type="text" 
                    value={customTime} 
                    onChange={e => setCustomTime(e.target.value)}
                    className="form-input"
                    placeholder="e.g. 08:30 AM"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    {t('dashboard.duration_mins', lang)}
                  </label>
                  <input 
                    type="number" 
                    value={customDuration} 
                    onChange={e => setCustomDuration(parseInt(e.target.value) || 20)}
                    className="form-input"
                    min="5" max="360"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    {t('dashboard.priority', lang)}
                  </label>
                  <select 
                    value={customPriority} 
                    onChange={e => setCustomPriority(e.target.value as any)}
                    className="form-input"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                <input 
                  type="checkbox" 
                  id="customMandatory"
                  checked={customMandatory}
                  onChange={e => setCustomMandatory(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--secondary)' }}
                />
                <label htmlFor="customMandatory" style={{ fontSize: '0.85rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                  {t('dashboard.mark_core', lang)}
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  {t('dashboard.initialize_task_btn', lang)}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddCustomTask(false)}>
                  {t('common.cancel', lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== RESCHEDULE MODAL OVERLAY ==================== */}
      {rescheduleTaskTarget && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="glass-card" style={{ width: '380px', border: '1px solid var(--border-color-hover)', padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px' }}>
              {t('dashboard.reschedule_title', lang)}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              {t('dashboard.reschedule_sub', lang)} <strong>{rescheduleTaskTarget.label}</strong>
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              <button onClick={() => handleTaskReschedule(rescheduleTaskTarget.id, 'Morning')} className="btn btn-secondary" style={{ padding: '12px', fontSize: '0.85rem', textAlign: 'left' }}>
                🌅 {t('dashboard.morning_slot', lang)}
              </button>
              <button onClick={() => handleTaskReschedule(rescheduleTaskTarget.id, 'Afternoon')} className="btn btn-secondary" style={{ padding: '12px', fontSize: '0.85rem', textAlign: 'left' }}>
                ☀️ {t('dashboard.afternoon_slot', lang)}
              </button>
              <button onClick={() => handleTaskReschedule(rescheduleTaskTarget.id, 'Evening')} className="btn btn-secondary" style={{ padding: '12px', fontSize: '0.85rem', textAlign: 'left' }}>
                🌆 {t('dashboard.evening_slot', lang)}
              </button>
              <button onClick={() => handleTaskReschedule(rescheduleTaskTarget.id, 'Night')} className="btn btn-secondary" style={{ padding: '12px', fontSize: '0.85rem', textAlign: 'left' }}>
                🌙 {t('dashboard.night_slot', lang)}
              </button>
              <button onClick={() => handleTaskReschedule(rescheduleTaskTarget.id, 'tomorrow')} className="btn btn-primary" style={{ padding: '12px', fontSize: '0.85rem', background: 'var(--grad-teal)', border: 'none' }}>
                ⏭️ {t('dashboard.reschedule_tomorrow', lang)}
              </button>
            </div>

            <button onClick={() => setRescheduleTaskTarget(null)} className="btn btn-secondary" style={{ width: '100%' }}>
              {t('common.cancel', lang)}
            </button>
          </div>
        </div>
      )}

      {/* ==================== SKIP MODAL OVERLAY ==================== */}
      {skipTaskTarget && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="glass-card" style={{ width: '380px', border: '1px solid var(--border-color-hover)', padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '8px' }}>
              {t('dashboard.skip_title', lang)}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {t('dashboard.skip_sub', lang)} <strong>{skipTaskTarget.label}</strong>
            </p>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                {t('dashboard.skip_reason_label', lang)}
              </label>
              <input
                type="text"
                placeholder={t('dashboard.skip_reason_placeholder', lang)}
                value={skipReason}
                onChange={e => setSkipReason(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleTaskSkip} className="btn btn-primary" style={{ flex: 1, background: 'var(--danger)', border: 'none' }}>
                {t('dashboard.confirm_skip_btn', lang)}
              </button>
              <button onClick={() => { setSkipTaskTarget(null); setSkipReason(''); }} className="btn btn-secondary" style={{ flex: 1 }}>
                {t('common.cancel', lang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TODAY'S INSIGHTS SECTION ==================== */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '32px', background: 'rgba(20,184,166,0.02)', border: '1px solid rgba(20,184,166,0.2)' }}>
        <h3 style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Sparkles size={18} />
          {t('dashboard.todays_insights', lang)}
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {todayInsights.map((insight, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.4 }}>
              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>•</span>
              <p>{insight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ==================== STUDENT PERSONA: MY SUBJECTS SECTION ==================== */}
      {isStudentPersona(account, data) && (
        <div className="glass-card glow-blue" style={{ padding: '24px', marginBottom: '32px', border: '1px solid rgba(139, 92, 246, 0.3)', background: 'rgba(139, 92, 246, 0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '1.6rem' }}>🎓</span>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {t('subjects.section_title', lang)}
                </h3>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {t('subjects.section_sub', lang)}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setActiveTab('subjects')}
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', border: 'none', padding: '8px 16px', fontSize: '0.85rem', fontWeight: 700 }}
              >
                + {t('subjects.add_subject_btn', lang)} / Study Mode
              </button>
            </div>
          </div>

          {/* List or Empty State */}
          {(() => {
            const studentSubjects = (data.habits || []).filter(h => h.type === 'subject');
            if (studentSubjects.length === 0) {
              return (
                <div style={{
                  padding: '24px',
                  textAlign: 'center',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px dashed rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  color: 'var(--text-muted)'
                }}>
                  <p style={{ margin: '0 0 12px 0', fontSize: '0.9rem' }}>{t('subjects.no_subjects', lang)}</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('subjects')}
                    className="btn btn-secondary"
                    style={{ fontSize: '0.85rem', padding: '6px 16px' }}
                  >
                    + {t('subjects.add_subject_btn', lang)}
                  </button>
                </div>
              );
            }

            return (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '14px' }}>
                {studentSubjects.map(subj => {
                  const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(subj.label.trim() + ' tutorial')}`;
                  return (
                    <div
                      key={subj.id}
                      style={{
                        background: 'rgba(20, 24, 39, 0.65)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-main)' }}>
                            {subj.label}
                          </h4>
                          <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700 }}>
                            🔥 {subj.streak || 0}d
                          </span>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          ⏱️ {subj.time || '09:30 AM'} ({subj.duration || 45}m)
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <a
                          href={ytUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary"
                          style={{
                            padding: '6px 10px',
                            fontSize: '0.75rem',
                            textDecoration: 'none',
                            color: '#f87171',
                            borderColor: 'rgba(239, 68, 68, 0.3)'
                          }}
                        >
                          📺 YouTube
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveTab('subjects')}
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        >
                          ✨ {t('subjects.test_me_btn', lang)}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* AI Daily Briefing Box */}
      <div className="glass-card pulse-glow-purple" style={{ padding: '24px', marginBottom: '32px', border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139, 92, 246, 0.03)' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles color="var(--secondary)" size={20} />
          {t('dashboard.ai_briefing_title', lang)}
        </h3>
        <p style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: '1.6', fontStyle: 'italic' }}>
          {loadingBrief ? t('dashboard.ai_loading', lang) : getAiBriefingFallback()}
        </p>
      </div>

      {/* ==================== DYNAMIC LIFE STAGE WORKSPACE ==================== */}
      <div className="glass-card glow-blue" style={{ padding: '24px', marginBottom: '32px', border: '1px solid rgba(59,130,246,0.3)', background: 'rgba(59,130,246,0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {t('dashboard.adaptive_console_label', lang)} ({((data.user.role || account?.onboarding?.personal?.occupation || 'working_professional') as string).replace('_', ' ')})
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{t('dashboard.workspace_title', lang)}</h3>
          </div>
          <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '4px 10px', borderRadius: '6px', color: 'var(--text-muted)' }}>
            {t('dashboard.status_active', lang)}
          </span>
        </div>

        {/* 1. STUDENT ROLES */}
        {((data.user.role || account?.onboarding?.personal?.occupation) === 'school_student' || 
          (data.user.role || account?.onboarding?.personal?.occupation) === 'college_student' || 
          (data.user.role || account?.onboarding?.personal?.occupation) === 'university_student') && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Study Timetable</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Data Structures exam prep</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', display: 'block', marginTop: '6px' }}>Time: 09:00 AM (90 mins)</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Leetcode DSA progress</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>3 medium tasks remaining</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '60%', height: '100%', background: 'var(--grad-primary)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>AI explanation hub</span>
              <button onClick={() => awardXp(15, "Requested AI explanation of Leetcode recursion trees")} className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.75rem', marginTop: '8px' }}>
                Ask Chapter explain
              </button>
            </div>
          </div>
        )}

        {/* 2. JOB SEEKER ROLE */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'job_seeker' && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Interview prep checklist</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>System Design & Behavior Mock</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent)', display: 'block', marginTop: '6px' }}>Status: Ready</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Portfolio Builder</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Resume score matches: 85%</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '85%', height: '100%', background: 'var(--grad-teal)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Task Tracking</span>
              <button onClick={() => setActiveTab('tasks')} className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.75rem', marginTop: '8px' }}>
                View Action Plan
              </button>
            </div>
          </div>
        )}

        {/* 3. WORKING PROFESSIONAL ROLE */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'working_professional' && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Meeting timeline</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>AWS Architecture alignment</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary)', display: 'block', marginTop: '6px' }}>Time: 11:00 AM (60 mins)</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Skill master targets</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Professional skill milestones</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '45%', height: '100%', background: 'var(--grad-primary)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Goal alignment</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Career milestone targets</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent)', display: 'block', marginTop: '6px' }}>Status: Tracked</span>
            </div>
          </div>
        )}

        {/* 4. FREELANCER ROLE */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'freelancer' && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Client manager</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Draft invoice milestone: Vercel</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'block', marginTop: '6px' }}>Value: $2,500 due</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Time tracker log</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Active focus target: 6 hours</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '70%', height: '100%', background: 'var(--grad-teal)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Invoice options</span>
              <button onClick={() => awardXp(20, "Logged hours invoice parameters to database")} className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.75rem', marginTop: '8px' }}>
                Log billable hour
              </button>
            </div>
          </div>
        )}

        {/* 5. ENTREPRENEUR ROLE */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'entrepreneur' && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Business Revenue</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>MRR projection: $124,500</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'block', marginTop: '6px' }}>Growth: +12% target</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Startup burn rate</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>$40,000 Monthly expenses</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '32%', height: '100%', background: 'var(--grad-rose)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Operations check</span>
              <button onClick={() => awardXp(30, "Executed AI cash burn audit parameters")} className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.75rem', marginTop: '8px' }}>
                Audit Cash Flow
              </button>
            </div>
          </div>
        )}

        {/* 6. HOMEMAKER / PARENT ROLE */}
        {((data.user.role || account?.onboarding?.personal?.occupation) === 'homemaker' || 
          (data.user.role || account?.onboarding?.personal?.occupation) === 'parent') && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Family schedules</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Mindfulness reflection schedule</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--primary)', display: 'block', marginTop: '6px' }}>Time: 08:00 PM</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Household ledger budget</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>Savings goal: $30,000</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '50%', height: '100%', background: 'var(--grad-teal)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Log logistics</span>
              <button onClick={() => awardXp(15, "Logged weekly groceries budget to ledger")} className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.75rem', marginTop: '8px' }}>
                Add ledger transaction
              </button>
            </div>
          </div>
        )}

        {/* 7. SENIOR CITIZEN ROLE */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'senior_citizen' && (
          <div className="grid-3" style={{ gap: '16px' }}>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Pill checklist alerts</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px', color: 'var(--danger)' }}>Take Multivitamin</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--danger)', display: 'block', marginTop: '6px' }}>Scheduled: 08:30 PM</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Walking goal tracker</span>
              <strong style={{ fontSize: '0.9rem', display: 'block', marginTop: '4px' }}>5,200 Steps completed</strong>
              <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                <div style={{ width: '86%', height: '100%', background: 'var(--grad-teal)' }} />
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Emergency Contact</span>
              <button onClick={() => awardXp(10, "Emergency contact protocol verified.")} className="btn btn-secondary" style={{ width: '100%', padding: '6px', fontSize: '0.75rem', marginTop: '8px', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)' }}>
                Verify Contact
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Grid Dashboard */}
      <div className="grid-3" style={{ marginBottom: '32px' }}>
        
        {/* Life Score Gauge */}
        <div className="glass-card pulse-glow-purple" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>{t('dashboard.life_score_title', lang)}</h3>
              <TrendingUp color="var(--secondary)" size={20} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: '16px 0' }}>
              <span style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1, color: '#fff' }}>{score.overall}</span>
              <span style={{ fontSize: '1.5rem', color: 'var(--secondary)', fontWeight: 'bold' }}>/100</span>
            </div>
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              {t('dashboard.life_score_gain', lang, { pct: '4' })}
            </p>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setActiveTab('habits')}>
              {t('dashboard.view_habits_btn', lang)} <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Mood & Energy Snapshot */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {t('dashboard.biometric_title', lang)}
          </h3>
          
          <div style={{ marginBottom: '20px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
              {t('dashboard.mood_state', lang)}
            </span>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '6px' }}>
              {(['Stressed', 'Tired', 'Neutral', 'Good', 'Excellent'] as const).map((m) => {
                const isSelected = todayLog.mood === m;
                const emoji = m === 'Excellent' ? '🌟' : m === 'Good' ? '😊' : m === 'Neutral' ? '😐' : m === 'Tired' ? '🥱' : '🤯';
                return (
                  <button
                    key={m}
                    onClick={() => handleMoodSelect(m)}
                    className="glass-card"
                    style={{
                      flex: 1,
                      padding: '8px 4px',
                      fontSize: '1.1rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: isSelected ? 'rgba(139,92,246,0.25)' : 'rgba(255,255,255,0.02)',
                      borderColor: isSelected ? 'var(--secondary)' : 'var(--border-color)',
                      cursor: 'pointer',
                      borderRadius: '8px'
                    }}
                    title={m}
                  >
                    <span>{emoji}</span>
                    <span style={{ fontSize: '0.65rem', marginTop: '4px', color: isSelected ? '#fff' : 'var(--text-muted)' }}>{m}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <span>{t('dashboard.energy_index', lang)}</span>
              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{todayLog.energy}/10</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={todayLog.energy} 
              onChange={(e) => handleEnergyChange(parseInt(e.target.value))}
              style={{
                width: '100%',
                background: 'rgba(255,255,255,0.1)',
                height: '6px',
                borderRadius: '3px',
                cursor: 'pointer',
                accentColor: 'var(--accent)'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-sub)', marginTop: '4px' }}>
              <span>{t('dashboard.depleted', lang)}</span>
              <span>{t('dashboard.optimal', lang)}</span>
            </div>
          </div>
        </div>

        {/* Daily Habits Quick Checklist */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {t('dashboard.habits_command_title', lang)}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.habits.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '8px' }}>🌱</span>
                <span style={{ fontSize: '0.875rem' }}>{t('dashboard.habits_empty_prompt', lang)}</span>
              </div>
            ) : (
              data.habits.slice(0, 4).map((h) => {
                const isCompleted = todayLog.habitsCompleted.includes(h.id);
                return (
                  <div 
                    key={h.id} 
                    onClick={() => toggleHabit(h.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: isCompleted ? 'rgba(16,185,129,0.06)' : 'rgba(255,255,255,0.02)',
                      border: '1px solid',
                      borderColor: isCompleted ? 'rgba(16,185,129,0.2)' : 'var(--border-color)',
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle2 size={18} color={isCompleted ? 'var(--success)' : 'var(--text-sub)'} />
                      <span style={{ fontSize: '0.9rem', textDecoration: isCompleted ? 'line-through' : 'none', color: isCompleted ? 'var(--text-muted)' : '#fff' }}>
                        {h.label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>🔥 {h.streak}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Twin Recommendations & Goals */}
      <div className="grid-2">
        {/* Digital Twin AI Insights */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap color="var(--accent)" size={20} />
            {t('dashboard.recommendations_title', lang)}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recommendations.map((rec) => (
              <div 
                key={rec.id} 
                style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  padding: '16px', 
                  borderRadius: '12px', 
                  background: 'rgba(255,255,255,0.02)', 
                  border: '1px solid var(--border-color)',
                  position: 'relative'
                }}
              >
                <div style={{ marginTop: '2px' }}>
                  {rec.type === 'priority' && <CheckCircle2 color="var(--secondary)" size={18} />}
                  {rec.type === 'warning' && <AlertTriangle color="var(--warning)" size={18} />}
                  {rec.type === 'info' && <HelpCircle color="var(--primary)" size={18} />}
                </div>
                <div>
                  <span className="pill" style={{ 
                    fontSize: '0.65rem', 
                    padding: '2px 6px', 
                    borderRadius: '4px',
                    background: rec.type === 'priority' ? 'rgba(139,92,246,0.15)' : rec.type === 'warning' ? 'rgba(245,158,11,0.15)' : 'rgba(59,130,246,0.15)',
                    color: rec.type === 'priority' ? 'var(--secondary)' : rec.type === 'warning' ? 'var(--warning)' : 'var(--primary)',
                    marginBottom: '6px',
                    display: 'inline-block'
                  }}>
                    {rec.badge}
                  </span>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
                    {rec.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Command Center Active Goals */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>
              {t('dashboard.goals_command_title', lang)}
            </h3>
            {activeGoals.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '8px' }}>🎯</span>
                <span style={{ fontSize: '0.875rem' }}>{t('dashboard.goals_empty_prompt', lang)}</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {activeGoals.map((g) => (
                  <div key={g.id} style={{ paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.925rem', fontWeight: '600' }}>{g.label}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 'bold' }}>{g.progress}%</span>
                    </div>
                    {/* Progress bar */}
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden', marginBottom: '8px' }}>
                      <div style={{ width: `${g.progress}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '3px' }}></div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>{t('dashboard.milestones', lang, { done: g.milestones.filter(m => m.completed).length, total: g.milestones.length })}</span>
                      <span>{t('dashboard.success_prob', lang)} <span style={{ color: g.successProbability > 80 ? 'var(--success)' : 'var(--warning)', fontWeight: 'bold' }}>{g.successProbability}%</span></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', marginTop: '16px' }} onClick={() => setActiveTab('tasks')}>
            {t('dashboard.manage_tasks_btn', lang)} <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
