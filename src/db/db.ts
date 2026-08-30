// LifeOS Database & Persistence Layer

export interface UserProfile {
  userId: string;
  name: string;
  level: number;
  xp: number;
  badges: string[]; // Badge IDs
  avatarSeed: string;
  role?: string;
}

export interface TestResult {
  id: string;
  date: string;
  score: number;
  total: number;
  percentage: number;
}

export interface SubjectStudyGuide {
  summary: string;
  keyConcepts: string[];
  studyTips: string[];
}

export interface Habit {
  id: string;
  label: string;
  category: 'health' | 'productivity' | 'finance' | 'learning' | 'relationships' | 'wellness';
  frequency: 'daily' | 'weekly' | 'monthly';
  streak: number;
  bestStreak: number;
  history: string[]; // List of YYYY-MM-DD completion dates
  riskLevel: 'low' | 'medium' | 'high';
  time?: string; // e.g. "08:00 AM"
  reminderEnabled?: boolean;
  missed?: boolean;
  type?: 'habit' | 'subject';
  duration?: number;
  studyGuide?: SubjectStudyGuide;
  testHistory?: TestResult[];
}

export interface Milestone {
  id: string;
  label: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  label: string;
  category: 'personal' | 'career' | 'learning' | 'finance' | 'fitness';
  progress: number;
  targetDate: string; // YYYY-MM-DD
  successProbability: number; // 0 to 100
  nextSteps: string[];
  milestones: Milestone[];
}

export interface Transaction {
  id: string;
  label: string;
  amount: number;
  type: 'income' | 'expense';
  date: string; // YYYY-MM-DD
}

export interface Skill {
  id: string;
  label: string;
  level: number; // 1-10
  xp: number; // 0-100 progress to next level
  category: string;
}

export interface JournalEntry {
  date: string; // YYYY-MM-DD
  mood: 'Excellent' | 'Good' | 'Neutral' | 'Tired' | 'Stressed';
  energy: number; // 1 to 10
  entry: string;
  achievements: string[];
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  waterIntake: number; // ml
  sleepHours: number;
  workoutMinutes: number;
  mood: 'Excellent' | 'Good' | 'Neutral' | 'Tired' | 'Stressed';
  energy: number;
  habitsCompleted: string[]; // Habit IDs completed on this day
  missedTasks?: string[]; // Task IDs or labels missed on this day
}

export interface FocusSession {
  id: string;
  topic: string;
  duration: number; // minutes
  date: string;
  notes: string;
  score?: number;
}

export interface MealLog {
  id: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  date: string;
}

export interface RoutineTask {
  id: string;
  label: string;
  title?: string;
  time: string; // e.g., "08:00 AM" or "Morning"
  category: 'health' | 'learning' | 'career' | 'personal' | 'finance' | 'wellness';
  duration: number; // minutes
  priority: 'low' | 'medium' | 'high';
  status?: 'todo' | 'progress' | 'blocked' | 'done';
  completed: boolean;
  skipped: boolean;
  skipReason?: string;
  rescheduled?: boolean;
  rescheduledTo?: string; // YYYY-MM-DD
  mandatory: boolean;
  linkedHabitId?: string;
  linkedGoalId?: string;
  originalDuration?: number;
  missed?: boolean;
  snoozedUntil?: string; // ISO timestamp or formatted time
  reminderEnabled?: boolean;
  dueDate?: string; // YYYY-MM-DD
  repeating?: 'none' | 'daily' | 'weekly' | 'monthly';
  labels?: string[];
  subtasks?: Array<{ id: string; label: string; completed: boolean }>;
  xpReward?: number;
  type?: 'task' | 'subject';
}

export interface DailyCheckIn {
  date: string;
  mood: 'Excellent' | 'Good' | 'Neutral' | 'Tired' | 'Stressed';
  energy: number; // 1 to 10
  availableTime: 'less_30' | '30_60' | '60_120' | 'more_120';
}

export interface DailyRoutine {
  date: string;
  checkIn?: DailyCheckIn;
  tasks: RoutineTask[];
  adaptiveFeedback?: string;
  overallStatus?: 'excellent' | 'normal' | 'simplified';
}

export interface TaskCompletion {
  taskId: string;
  date: string;
  completedAt: string;
  xpAwarded: number;
}

export interface ReminderSettings {
  enabled: boolean;
  leadMinutes: number; // 0 = exact time, 5 = 5 min before, 10 = 10 min before
  soundEnabled?: boolean;
  permissionRequested?: boolean;
}

export interface LifeOSData {
  userId: string;
  user: UserProfile;
  habits: Habit[];
  goals: Goal[];
  skills: Skill[];
  transactions: Transaction[];
  dailyLogs: { [date: string]: DailyLog };
  journals: { [date: string]: JournalEntry };
  studySessions?: FocusSession[];
  mealLogs?: MealLog[];
  dailyRoutines?: { [date: string]: DailyRoutine };
  settings?: {
    reminders?: ReminderSettings;
  };
}

// Default badges dictionary
export interface Badge {
  id: string;
  label: string;
  description: string;
  icon: string;
  category: string;
}

export const BADGES: Badge[] = [
  { id: 'consistency_3', label: 'Streak Starter', description: 'Maintain a 3-day habit streak', icon: '🔥', category: 'habits' },
  { id: 'consistency_10', label: 'Habit Hero', description: 'Maintain a 10-day habit streak', icon: '⚡', category: 'habits' },
  { id: 'finance_saver', label: 'Wealth Builder', description: 'Accumulate ₹15,000 in monthly savings', icon: '💎', category: 'finance' },
  { id: 'learning_master', label: 'Polymath', description: 'Reach Level 5 in any learning skill', icon: '🧠', category: 'learning' },
  { id: 'wellness_zen', label: 'Zen Master', description: 'Log a week of Excellent mood reviews', icon: '🌸', category: 'wellness' },
  { id: 'goal_slayer', label: 'Overachiever', description: 'Complete all milestones for a high-priority goal', icon: '🏆', category: 'goals' }
];

// Helper to generate dates relative to today
const getRelativeDateString = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  return date.toISOString().split('T')[0];
};

export const getInitialData = (email: string, name: string): LifeOSData => {
  const cleanEmail = email.toLowerCase().trim();
  const isSeedUser = cleanEmail === 'kanimozhi.twin@gmail.com';

  if (!isSeedUser) {
    return {
      userId: cleanEmail,
      user: {
        userId: cleanEmail,
        name: name,
        level: 1,
        xp: 0,
        badges: [],
        avatarSeed: name.toLowerCase().replace(/\s+/g, '_')
      },
      habits: [],
      goals: [],
      skills: [],
      transactions: [],
      dailyLogs: {},
      journals: {},
      studySessions: [],
      mealLogs: [],
      dailyRoutines: {}
    };
  }

  const todayStr = getRelativeDateString(0);
  
  // Generate 30 days of mock log data to populate charts and heatmaps beautifully
  const dailyLogs: { [date: string]: DailyLog } = {};
  const journals: { [date: string]: JournalEntry } = {};

  const moods: DailyLog['mood'][] = ['Excellent', 'Good', 'Neutral', 'Tired', 'Stressed'];

  for (let i = 30; i >= 0; i--) {
    const dStr = getRelativeDateString(i);
    // Determine random but semi-realistic values
    const seed = i % 7;
    const moodIdx = seed === 0 ? 4 : seed === 6 ? 3 : seed % 3; // Neutral, Good, Excellent, Stressed, Tired
    const energy = moodIdx === 0 ? 8 : moodIdx === 1 ? 7 : moodIdx === 2 ? 6 : moodIdx === 3 ? 4 : 5;
    
    // Water: 1500 - 3000 ml
    const water = 1500 + ((i * 350) % 1600);
    // Sleep: 6 - 9 hours
    const sleep = 6 + ((i * 13) % 4);
    // Workouts: 0, 30, 45, 60 mins
    const workout = i % 3 === 0 ? 30 + ((i * 15) % 45) : 0;

    // completed habits: random subset
    const completed: string[] = [];
    if (water >= 2000) completed.push('h_water');
    if (workout > 0) completed.push('h_gym');
    if (i % 2 === 0) completed.push('h_meditate');
    if (i % 4 !== 0) completed.push('h_dsa');
    if (i % 5 !== 1) completed.push('h_finance');

    dailyLogs[dStr] = {
      date: dStr,
      waterIntake: water,
      sleepHours: sleep,
      workoutMinutes: workout,
      mood: moods[moodIdx],
      energy,
      habitsCompleted: completed
    };

    // Add journal entries for some days
    if (i % 3 === 0) {
      journals[dStr] = {
        date: dStr,
        mood: moods[moodIdx],
        energy,
        entry: i === 0 
          ? "Today was a productive day. Worked on my personal goals, finalized some study logs, and felt high energy. Digital Twin forecasting looking solid!"
          : `Reflections for ${dStr}: Keeping up with routine. Felt a bit ${moods[moodIdx].toLowerCase()} but managed to lock in study times and hydration.`,
        achievements: i % 6 === 0 ? ['Completed a 4-hour focus block', 'Hit 3L hydration goal'] : []
      };
    }
  }

  return {
    userId: cleanEmail,
    user: {
      userId: cleanEmail,
      name: 'Kanimozhi',
      level: 4,
      xp: 320,
      badges: ['consistency_3', 'wellness_zen'],
      avatarSeed: 'kanimozhi'
    },
    habits: [
      { id: 'h_meditate', label: 'Mindful Meditation & Breathing (15m)', category: 'wellness', frequency: 'daily', streak: 4, bestStreak: 8, history: [getRelativeDateString(0), getRelativeDateString(1), getRelativeDateString(2), getRelativeDateString(3)], riskLevel: 'low' },
      { id: 'h_reading', label: 'Daily Focused Skill & Book Reading', category: 'learning', frequency: 'daily', streak: 9, bestStreak: 12, history: Array.from({length: 9}, (_, idx) => getRelativeDateString(idx)), riskLevel: 'low' },
      { id: 'h_water', label: 'Drink 3 Liters Water', category: 'health', frequency: 'daily', streak: 12, bestStreak: 15, history: Array.from({length: 12}, (_, idx) => getRelativeDateString(idx)), riskLevel: 'low' },
      { id: 'h_gym', label: 'Physical Exercise / Cardio Session', category: 'health', frequency: 'daily', streak: 0, bestStreak: 5, history: [getRelativeDateString(2), getRelativeDateString(4)], riskLevel: 'high' },
      { id: 'h_finance', label: 'Log Daily Expense & Save Surplus', category: 'finance', frequency: 'daily', streak: 3, bestStreak: 9, history: [getRelativeDateString(0), getRelativeDateString(1), getRelativeDateString(2)], riskLevel: 'medium' }
    ],
    goals: [
      {
        id: 'g_career_milestone',
        label: 'Deliver High-Impact Career Milestone Project',
        category: 'career',
        progress: 70,
        targetDate: getRelativeDateString(-120), 
        successProbability: 85,
        nextSteps: ['Complete project roadmap', 'Review weekly milestones', 'Finalize deliverable polish'],
        milestones: [
          { id: 'm1', label: 'Draft initial architecture and outline', completed: true },
          { id: 'm2', label: 'Build and test core prototypes', completed: true },
          { id: 'm3', label: 'Prepare documentation & metrics', completed: false },
          { id: 'm4', label: 'Launch final deliverable', completed: false }
        ]
      },
      {
        id: 'g_savings',
        label: 'Build Emergency Fund of ₹100,000',
        category: 'finance',
        progress: 45,
        targetDate: getRelativeDateString(-180), 
        successProbability: 92,
        nextSteps: ['Transfer ₹15,000 monthly auto-deposits', 'Reduce weekend premium dinners', 'Forecast investment returns'],
        milestones: [
          { id: 'ms1', label: 'Reach ₹25,000 savings pool', completed: true },
          { id: 'ms2', label: 'Reach ₹50,000 savings pool', completed: false },
          { id: 'ms3', label: 'Reach ₹100,000 savings pool', completed: false }
        ]
      },
      {
        id: 'g_running',
        label: 'Run 10km Non-stop in Under 50 Mins',
        category: 'fitness',
        progress: 30,
        targetDate: getRelativeDateString(-90), 
        successProbability: 60,
        nextSteps: ['Run 3 times a week (increasing 1km each run)', 'Track active VO2 max', 'Do lower body strength routine'],
        milestones: [
          { id: 'mf1', label: 'Run 5km without stopping', completed: true },
          { id: 'mf2', label: 'Run 8km under 45 mins', completed: false },
          { id: 'mf3', label: 'Complete 10km run under 50 mins', completed: false }
        ]
      }
    ],
    skills: [
      { id: 's_react', label: 'React / Next.js Development', level: 6, xp: 80, category: 'Engineering' },
      { id: 's_algorithms', label: 'Algorithms & Data Structures', level: 7, xp: 45, category: 'Computer Science' },
      { id: 's_finance_mgmt', label: 'Personal Finance & Asset Allocation', level: 4, xp: 20, category: 'Economics' },
      { id: 's_communication', label: 'Technical Writing & Public Speaking', level: 5, xp: 60, category: 'Humanities' }
    ],
    transactions: [
      { id: 't1', label: 'Scholarship / Freelance Credit', amount: 25000, type: 'income', date: getRelativeDateString(10) },
      { id: 't2', label: 'Weekly Groceries & Meal Prep', amount: 2200, type: 'expense', date: getRelativeDateString(7) },
      { id: 't3', label: 'Coffee & Coworking space pass', amount: 850, type: 'expense', date: getRelativeDateString(4) },
      { id: 't4', label: 'Subscription (LeetCode Premium)', amount: 1500, type: 'expense', date: getRelativeDateString(2) },
      { id: 't5', label: 'Savings Pool auto-allocation', amount: 5000, type: 'income', date: getRelativeDateString(1) }
    ],
    dailyLogs,
    journals,
    studySessions: [],
    mealLogs: [],
    dailyRoutines: {}
  };
};

// Removed unused loadData / saveData to secure database boundaries

// Life score calculation engine
export interface LifeScoreBreakdown {
  overall: number;
  health: number;
  productivity: number;
  finance: number;
  learning: number;
  relationships: number;
  wellness: number;
}

export const calculateLifeScore = (data: LifeOSData): LifeScoreBreakdown => {
  // 1. Health Score (hydration + sleep + workouts over last 7 days)
  let healthSum = 0;
  const recentDaysCount = 7;
  for (let i = 0; i < recentDaysCount; i++) {
    const dStr = getRelativeDateString(i);
    const log = data.dailyLogs[dStr];
    if (log) {
      const waterFactor = Math.min(log.waterIntake / 3000, 1) * 35;
      const sleepFactor = Math.min(log.sleepHours / 7.5, 1.1) * 35;
      const workoutFactor = log.workoutMinutes > 0 ? 30 : 0;
      healthSum += Math.min(100, waterFactor + sleepFactor + workoutFactor);
    } else {
      healthSum += 50;
    }
  }
  const health = Math.round(healthSum / recentDaysCount);

  // 2. Productivity Score (Habit compliance + Goal milestone progress)
  const totalHabits = data.habits.length;
  let habitScore = 0;
  if (totalHabits > 0) {
    const totalCompletions = data.habits.reduce((acc, h) => acc + h.streak, 0);
    const bestStreaks = data.habits.reduce((acc, h) => acc + h.bestStreak, 0);
    const ratio = bestStreaks > 0 ? totalCompletions / bestStreaks : 0.5;
    habitScore = 50 + Math.round(ratio * 50);
  } else {
    habitScore = 70;
  }
  const goalProgressSum = data.goals.reduce((acc, g) => acc + g.progress, 0);
  const averageGoalProgress = data.goals.length > 0 ? goalProgressSum / data.goals.length : 70;
  const productivity = Math.round((habitScore * 0.4) + (averageGoalProgress * 0.6));

  // 3. Finance Score (savings rate vs target savings)
  const monthlySavings = 15000;
  const targetSavings = 25000;
  const finance = Math.min(100, Math.round((monthlySavings / targetSavings) * 100));

  // 4. Learning Score (skill levels average)
  const totalSkills = data.skills.length;
  const skillsSum = data.skills.reduce((acc, s) => acc + s.level, 0);
  const averageSkillLevel = totalSkills > 0 ? skillsSum / totalSkills : 5;
  const learning = Math.min(100, Math.round((averageSkillLevel / 10) * 100));

  // 5. Relationships Score (mock interactive value)
  const relationships = 82;

  // 6. Wellness Score (mood and energy trends over 7 days)
  let wellnessSum = 0;
  for (let i = 0; i < recentDaysCount; i++) {
    const dStr = getRelativeDateString(i);
    const log = data.dailyLogs[dStr];
    if (log) {
      let moodVal = 60;
      if (log.mood === 'Excellent') moodVal = 100;
      else if (log.mood === 'Good') moodVal = 85;
      else if (log.mood === 'Neutral') moodVal = 70;
      else if (log.mood === 'Tired') moodVal = 55;
      else if (log.mood === 'Stressed') moodVal = 40;
      
      const energyVal = log.energy * 10;
      wellnessSum += (moodVal * 0.6) + (energyVal * 0.4);
    } else {
      wellnessSum += 70;
    }
  }
  const wellness = Math.round(wellnessSum / recentDaysCount);

  // Overall Score (average of categories)
  const overall = Math.round((health + productivity + finance + learning + relationships + wellness) / 6);

  return {
    overall,
    health,
    productivity,
    finance,
    learning,
    relationships,
    wellness
  };
};
