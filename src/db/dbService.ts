// Multi-user Auth & Storage Service for LifeOS
import type { LifeOSData, UserProfile } from './db';
import { getInitialData } from './db';

export interface OnboardingData {
  personal: {
    age: number;
    gender: string;
    country: string;
    language: string;
    occupation: string;
    education: string;
    availableTime?: 'less_30' | '30_60' | '60_120' | 'more_120';
    wakeUpTime?: string;
    sleepTime?: string;
  };
  goals: {
    career: string;
    learning: string;
    health: string;
    financial: string;
    personal: string;
  };
  health: {
    height: number; // cm
    weight: number; // kg
    activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
    sleepSchedule: string; // e.g., "11:00 PM - 7:00 AM"
    foodPreference: string; // e.g., "Vegetarian", "High Protein", "Anything"
    allergies: string;
  };
  finance: {
    monthlyIncome: number;
    monthlyExpenses: number;
    savingsTarget: number;
    investmentExperience: 'none' | 'beginner' | 'intermediate' | 'expert';
  };
  learning: {
    interests: string[];
    skills: string[];
    currentTopics: string[];
    targetSkills: string[];
    learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
    weaknesses?: string[];
  };
  preferences?: {
    theme: 'dark' | 'light' | 'amoled';
    notifications: 'all' | 'essential' | 'none';
  };
}

export interface UserAccount {
  email: string;
  passwordHash: string; // Stored in plain text for this local prototype
  name: string;
  onboarding?: OnboardingData;
  data: LifeOSData;
  openAiKey?: string;
}

const USERS_KEY = 'lifeos_users_db';
const SESSION_KEY = 'lifeos_active_session';

// Load all registered users from local storage with Kanimozhi seed default
export const getAllUsers = (): { [email: string]: UserAccount } => {
  const data = localStorage.getItem(USERS_KEY);
  
  const getKanimozhiSeed = (): UserAccount => {
    return {
      email: 'kanimozhi.twin@gmail.com',
      name: 'Kanimozhi',
      passwordHash: hashPassword('password'),
      data: getInitialData('kanimozhi.twin@gmail.com', 'Kanimozhi'),
      onboarding: {
        personal: { 
          age: 23, 
          gender: 'Female', 
          country: 'India', 
          language: 'Tamil & English', 
          occupation: 'Software Engineer Intern', 
          education: 'Master of Computer Applications',
          availableTime: 'more_120',
          wakeUpTime: '06:30 AM',
          sleepTime: '11:00 PM'
        },
        goals: {
          career: 'Secure full-time FAANG Software Engineer (SDE-1) position',
          learning: 'Master machine learning and advanced system design principles',
          health: 'Improve cardiovascular endurance and run 10k sub-50',
          financial: 'Build an emergency capital vault of ₹100,000 and invest in index assets',
          personal: 'Develop consistent daily mindfulness and log reflections regularly'
        },
        health: { height: 165, weight: 60, activityLevel: 'moderate', sleepSchedule: '11:00 PM - 6:30 AM', foodPreference: 'High Protein Vegetarian', allergies: 'None' },
        finance: { monthlyIncome: 35000, monthlyExpenses: 12000, savingsTarget: 15000, investmentExperience: 'beginner' },
        learning: {
          interests: ['Computer Science', 'System Design', 'AI & Machine Learning'],
          skills: ['React.js', 'Data Structures', 'JavaScript'],
          currentTopics: ['Leetcode Recursion', 'TypeScript Generics'],
          targetSkills: ['System Design', 'ML modeling', 'Python Advanced'],
          learningStyle: 'visual'
        }
      }
    };
  };

  if (!data) {
    const seeded = { 'kanimozhi.twin@gmail.com': getKanimozhiSeed() };
    saveAllUsers(seeded);
    return seeded;
  }

  try {
    const users = JSON.parse(data);
    if (!users['kanimozhi.twin@gmail.com']) {
      users['kanimozhi.twin@gmail.com'] = getKanimozhiSeed();
      saveAllUsers(users);
    }
    return users;
  } catch (e) {
    console.error("Failed to parse users database", e);
    return {};
  }
};

// Save users database
export const saveAllUsers = (users: { [email: string]: UserAccount }) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Password Hashing Utility
export const hashPassword = (password: string): string => {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(16);
};

// Authentication services
export const dbService = {
  // Row Level Security check
  enforceRLS: (email: string) => {
    const activeSession = dbService.getActiveUserEmail();
    if (!activeSession) {
      throw new Error("RLS Violation: Attempted to query database without an active session.");
    }
    if (activeSession.toLowerCase().trim() !== email.toLowerCase().trim()) {
      throw new Error(`RLS Violation: Unauthorized database access. Active session '${activeSession}' does not match target resource owner '${email}'.`);
    }
  },

  signUp: (email: string, name: string, passwordRaw: string): { success: boolean; error?: string } => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    
    if (users[cleanEmail]) {
      return { success: false, error: 'User with this email already exists.' };
    }

    // Initialize mock data structure for user
    const initialData = getInitialData(cleanEmail, name);

    users[cleanEmail] = {
      email: cleanEmail,
      name,
      passwordHash: hashPassword(passwordRaw),
      data: initialData
    };

    saveAllUsers(users);
    
    // Set active session
    localStorage.setItem(SESSION_KEY, cleanEmail);
    return { success: true };
  },

  login: (email: string, passwordRaw: string): { success: boolean; error?: string } => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    const user = users[cleanEmail];

    if (!user || user.passwordHash !== hashPassword(passwordRaw)) {
      return { success: false, error: 'Invalid email or password.' };
    }

    localStorage.setItem(SESSION_KEY, cleanEmail);
    return { success: true };
  },

  googleLogin: (email: string, name: string): { success: boolean } => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    
    if (!users[cleanEmail]) {
      const initialData = getInitialData(cleanEmail, name);
      users[cleanEmail] = {
        email: cleanEmail,
        name,
        passwordHash: 'google_oauth_bypass',
        data: initialData
      };
      saveAllUsers(users);
    }
    
    localStorage.setItem(SESSION_KEY, cleanEmail);
    return { success: true };
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getActiveUserEmail: (): string | null => {
    return localStorage.getItem(SESSION_KEY);
  },

  getCurrentUserAccount: (): UserAccount | null => {
    const email = dbService.getActiveUserEmail();
    if (!email) return null;
    dbService.enforceRLS(email);
    const users = getAllUsers();
    const account = users[email.toLowerCase().trim()] || null;
    if (account && account.data && !account.data.userId) {
      account.data.userId = email;
    }
    return account;
  },

  updateCurrentUserData: (data: LifeOSData) => {
    const email = dbService.getActiveUserEmail();
    if (!email) return;
    dbService.enforceRLS(email);
    
    const cleanEmail = email.toLowerCase().trim();
    const cleanUserId = (data.userId || email).toLowerCase().trim();
    if (cleanUserId !== cleanEmail) {
      throw new Error("RLS Violation: Cannot update data belonging to another user ID.");
    }
    
    if (!data.userId) {
      data.userId = email;
    }
    
    const users = getAllUsers();
    if (users[cleanEmail]) {
      users[cleanEmail].data = data;
      // Keep main display profile name synchronized
      users[cleanEmail].name = data.user.name;
      saveAllUsers(users);
    }
  },

  saveOnboarding: (onboarding: OnboardingData) => {
    const email = dbService.getActiveUserEmail();
    if (!email) return;
    dbService.enforceRLS(email);
    
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    const userAccount = users[cleanEmail];
    if (userAccount) {
      userAccount.onboarding = onboarding;
      
      // Personalize user's goals & health metrics in their LifeOSData based on onboarding inputs!
      const userData = userAccount.data;
      userData.user.name = userAccount.name;
      
      // Update Goals based on onboarding inputs
      userData.goals = [
        {
          id: 'g_career_onboard',
          label: onboarding.goals.career || 'Achieve target career benchmarks',
          category: 'career',
          progress: 10,
          targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          successProbability: 75,
          nextSteps: ['Define milestone timeline', 'Identify primary skill requirements'],
          milestones: [{ id: 'mc1', label: 'Draft action framework', completed: true }]
        },
        {
          id: 'g_learning_onboard',
          label: `Learn: ${onboarding.learning.currentTopics.join(', ') || 'Target skills'}`,
          category: 'learning',
          progress: 5,
          targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          successProbability: 80,
          nextSteps: ['Search free learning channels', 'Schedule weekly practice sessions'],
          milestones: [{ id: 'ml1', label: 'Begin introductory roadmap', completed: false }]
        },
        {
          id: 'g_health_onboard',
          label: onboarding.goals.health || 'Optimize health metrics',
          category: 'fitness',
          progress: 20,
          targetDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          successProbability: 85,
          nextSteps: ['Establish workout frequency', 'Monitor dietary macro splits'],
          milestones: [{ id: 'mh1', label: 'Log base metrics', completed: true }]
        },
        {
          id: 'g_finance_onboard',
          label: `Save ₹${onboarding.finance.savingsTarget.toLocaleString()} (Target)`,
          category: 'finance',
          progress: 0,
          targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          successProbability: 70,
          nextSteps: ['Audit daily discretionary expenses', 'Connect sandbox banking parameters'],
          milestones: [{ id: 'mf1', label: 'Set up savings vault', completed: false }]
        }
      ];

      // Update Health habits based on onboarding height/weight/sleep
      userData.habits = [
        { id: 'h_water', label: 'Drink 3L Hydration', category: 'health', frequency: 'daily', streak: 3, bestStreak: 5, history: [], riskLevel: 'low' },
        { id: 'h_sleep', label: `Sleep: ${onboarding.health.sleepSchedule}`, category: 'health', frequency: 'daily', streak: 2, bestStreak: 4, history: [], riskLevel: 'low' },
        { id: 'h_workout', label: `Activity Block (${onboarding.health.activityLevel})`, category: 'health', frequency: 'daily', streak: 1, bestStreak: 3, history: [], riskLevel: 'medium' },
        { id: 'h_finance_log', label: 'Log all expenses', category: 'finance', frequency: 'daily', streak: 4, bestStreak: 8, history: [], riskLevel: 'low' }
      ];

      // Add target topics to skills array
      userData.skills = onboarding.learning.targetSkills.map((s, idx) => ({
        id: `s_onboard_${idx}`,
        label: s,
        level: 1,
        xp: 10,
        category: onboarding.learning.interests[0] || 'Core Domain'
      }));

      userAccount.data = userData;
      saveAllUsers(users);
    }
  },

  getOpenAiKey: (): string | undefined => {
    const email = dbService.getActiveUserEmail();
    if (!email) return undefined;
    dbService.enforceRLS(email);
    const users = getAllUsers();
    return users[email.toLowerCase().trim()]?.openAiKey;
  },

  setOpenAiKey: (key: string) => {
    const email = dbService.getActiveUserEmail();
    if (!email) return;
    dbService.enforceRLS(email);
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    if (users[cleanEmail]) {
      users[email].openAiKey = key;
      saveAllUsers(users);
    }
  },

  resetPassword: (email: string, passwordRaw: string): boolean => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    if (users[cleanEmail]) {
      users[cleanEmail].passwordHash = hashPassword(passwordRaw);
      saveAllUsers(users);
      return true;
    }
    return false;
  },

  resetUserData: (email: string, cleanData: LifeOSData) => {
    const cleanEmail = email.toLowerCase().trim();
    dbService.enforceRLS(cleanEmail);
    const users = getAllUsers();
    if (users[cleanEmail]) {
      users[cleanEmail].data = cleanData;
      delete users[cleanEmail].onboarding;
      saveAllUsers(users);
    }
  }
};
