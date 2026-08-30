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
    persona?: string;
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

export type AIProvider = 'openai' | 'gemini';

export interface UserAccount {
  email: string;
  passwordHash: string; // Stored in plain text for this local prototype
  name: string;
  onboarding?: OnboardingData;
  data: LifeOSData;
  openAiKey?: string;
  geminiKey?: string;
  aiProvider?: AIProvider;
}

const USERS_KEY = 'lifeos_users_db';
const SESSION_KEY = 'lifeos_active_session';

// Load all registered users from local storage with Kanimozhi seed default
export const getAllUsers = (): { [email: string]: UserAccount } => {
  if (typeof localStorage === 'undefined') return {};
  const data = localStorage.getItem(USERS_KEY);
  
  const getKanimozhiSeed = (): UserAccount => {
    return {
      email: 'kanimozhi.twin@gmail.com',
      name: 'Kanimozhi',
      passwordHash: '861eeec7f150c07080f06a479936b53c1193076431aee7f894543fc87e99d0b3', // SHA-256 salted hash of 'password'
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
          career: 'Master daily productivity and routine consistency',
          learning: 'Daily 45-minute focused skill learning block',
          health: 'Improve cardiovascular endurance and run 10k',
          financial: 'Build an emergency capital vault of ₹100,000 and invest in index assets',
          personal: 'Develop consistent daily mindfulness and log reflections regularly'
        },
        health: { height: 165, weight: 60, activityLevel: 'moderate', sleepSchedule: '11:00 PM - 6:30 AM', foodPreference: 'High Protein Vegetarian', allergies: 'None' },
        finance: { monthlyIncome: 35000, monthlyExpenses: 12000, savingsTarget: 15000, investmentExperience: 'beginner' },
        learning: {
          interests: ['Personal Growth', 'Skill Building'],
          skills: ['Daily Execution', 'Consistency'],
          currentTopics: ['Habit Psychology', 'Focus Techniques'],
          targetSkills: ['Deep Work', 'Time Management'],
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
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};

const DEFAULT_SALT = 'lifeos_salt_v1_';

// Cryptographic Password Hashing using Web Crypto API (SHA-256 + Salt)
export const hashPassword = async (password: string, salt: string = DEFAULT_SALT): Promise<string> => {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder();
    const data = enc.encode(salt + password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback checksum if subtle crypto is unavailable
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
  enforceRLS: (email: string): boolean => {
    const activeSession = dbService.getActiveUserEmail();
    if (!activeSession) {
      return false;
    }
    if (activeSession.toLowerCase().trim() !== email.toLowerCase().trim()) {
      console.warn(`RLS Warning: Active session '${activeSession}' does not match target '${email}'.`);
      return false;
    }
    return true;
  },

  signUp: async (email: string, name: string, passwordRaw: string): Promise<{ success: boolean; error?: string }> => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    
    if (users[cleanEmail]) {
      return { success: false, error: 'User with this email already exists.' };
    }

    // Initialize mock data structure for user
    const initialData = getInitialData(cleanEmail, name);
    const passwordHash = await hashPassword(passwordRaw);

    users[cleanEmail] = {
      email: cleanEmail,
      name,
      passwordHash,
      data: initialData
    };

    saveAllUsers(users);
    
    // Set active session
    localStorage.setItem(SESSION_KEY, cleanEmail);
    return { success: true };
  },

  login: async (email: string, passwordRaw: string): Promise<{ success: boolean; error?: string }> => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    const user = users[cleanEmail];

    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }

    const hashedInput = await hashPassword(passwordRaw);

    // Fallback legacy checksum for migration
    const legacyChecksum = (pwd: string) => {
      let hash = 0;
      for (let i = 0; i < pwd.length; i++) {
        const char = pwd.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
      }
      return hash.toString(16);
    };

    if (user.passwordHash !== hashedInput && user.passwordHash !== legacyChecksum(passwordRaw) && user.passwordHash !== passwordRaw) {
      return { success: false, error: 'Invalid email or password.' };
    }

    // Transparently upgrade legacy hash to modern salted SHA-256
    if (user.passwordHash !== hashedInput) {
      user.passwordHash = hashedInput;
      saveAllUsers(users);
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
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(SESSION_KEY);
    }
  },

  getActiveUserEmail: (): string | null => {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(SESSION_KEY);
  },

  getCurrentUserAccount: (): UserAccount | null => {
    const email = dbService.getActiveUserEmail();
    if (!email) return null;
    if (!dbService.enforceRLS(email)) return null;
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
    if (!dbService.enforceRLS(email)) return;
    
    const cleanEmail = email.toLowerCase().trim();
    const cleanUserId = (data.userId || email).toLowerCase().trim();
    if (cleanUserId !== cleanEmail) {
      console.warn("RLS Warning: Cannot update data belonging to another user ID.");
      return;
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
    if (!dbService.enforceRLS(email)) return;
    
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    const userAccount = users[cleanEmail];
    if (userAccount) {
      userAccount.onboarding = onboarding;
      
      // Personalize user's goals & health metrics in their LifeOSData based on onboarding inputs!
      const userData = userAccount.data;
      userData.user.name = userAccount.name;
      
      // Update Goals based on onboarding inputs if user entered a custom goal.
      // Only seed a goal if the user currently has ZERO goals (fresh account from initial
      // onboarding). This prevents saveOnboarding from destroying goals that were added
      // after onboarding (e.g. when the user updates their language preference in Settings).
      if (onboarding.goals?.career && onboarding.goals.career.trim() && userData.goals.length === 0) {
        userData.goals = [
          {
            id: `g_${Date.now()}`,
            label: onboarding.goals.career.trim(),
            category: 'career',
            progress: 10,
            targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            successProbability: 80,
            nextSteps: ['Maintain daily habit consistency', 'Track weekly milestones'],
            milestones: [{ id: 'mc1', label: 'Launch daily routine tracker', completed: true }]
          }
        ];
      }

      userAccount.data = userData;
      saveAllUsers(users);
    }
  },

  getOpenAiKey: (): string | undefined => {
    const email = dbService.getActiveUserEmail();
    if (!email) return undefined;
    if (!dbService.enforceRLS(email)) return undefined;
    const users = getAllUsers();
    return users[email.toLowerCase().trim()]?.openAiKey;
  },

  setOpenAiKey: (key: string) => {
    const email = dbService.getActiveUserEmail();
    if (!email) return;
    if (!dbService.enforceRLS(email)) return;
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    if (users[cleanEmail]) {
      users[cleanEmail].openAiKey = key;
      saveAllUsers(users);
    }
  },

  getGeminiKey: (): string | undefined => {
    const email = dbService.getActiveUserEmail();
    if (!email) return undefined;
    if (!dbService.enforceRLS(email)) return undefined;
    const users = getAllUsers();
    return users[email.toLowerCase().trim()]?.geminiKey;
  },

  setGeminiKey: (key: string) => {
    const email = dbService.getActiveUserEmail();
    if (!email) return;
    if (!dbService.enforceRLS(email)) return;
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    if (users[cleanEmail]) {
      users[cleanEmail].geminiKey = key;
      saveAllUsers(users);
    }
  },

  getAiProvider: (): AIProvider => {
    const email = dbService.getActiveUserEmail();
    if (!email) return 'gemini';
    const users = getAllUsers();
    const user = users[email.toLowerCase().trim()];
    if (user?.aiProvider) return user.aiProvider;
    // Default to whichever key is configured
    if (user?.geminiKey && !user?.openAiKey) return 'gemini';
    if (user?.openAiKey && !user?.geminiKey) return 'openai';
    return 'gemini'; // Free tier Google Gemini default
  },

  setAiProvider: (provider: AIProvider) => {
    const email = dbService.getActiveUserEmail();
    if (!email) return;
    if (!dbService.enforceRLS(email)) return;
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    if (users[cleanEmail]) {
      users[cleanEmail].aiProvider = provider;
      saveAllUsers(users);
    }
  },

  getActiveAiConfig: (): { provider: AIProvider; key: string } => {
    const provider = dbService.getAiProvider();
    const openKey = dbService.getOpenAiKey() || '';
    const geminiKey = dbService.getGeminiKey() || '';

    let activeKey = provider === 'gemini' ? geminiKey : openKey;
    let activeProvider = provider;

    // If active selected provider has no key, fallback to alternative if it has one
    if (!activeKey) {
      if (provider === 'gemini' && openKey) {
        activeProvider = 'openai';
        activeKey = openKey;
      } else if (provider === 'openai' && geminiKey) {
        activeProvider = 'gemini';
        activeKey = geminiKey;
      }
    }

    return { provider: activeProvider, key: activeKey };
  },

  resetPassword: async (email: string, passwordRaw: string): Promise<boolean> => {
    const users = getAllUsers();
    const cleanEmail = email.toLowerCase().trim();
    if (users[cleanEmail]) {
      users[cleanEmail].passwordHash = await hashPassword(passwordRaw);
      saveAllUsers(users);
      return true;
    }
    return false;
  },

  resetUserData: (email: string, cleanData: LifeOSData) => {
    const cleanEmail = email.toLowerCase().trim();
    if (!dbService.enforceRLS(cleanEmail)) return;
    const users = getAllUsers();
    if (users[cleanEmail]) {
      users[cleanEmail].data = cleanData;
      delete users[cleanEmail].onboarding;
      saveAllUsers(users);
    }
  }
};

export const isStudentPersona = (account?: UserAccount | null, data?: LifeOSData | null): boolean => {
  const p = account?.onboarding?.personal?.persona?.toLowerCase();
  const occ = account?.onboarding?.personal?.occupation?.toLowerCase();
  const role = data?.user?.role?.toLowerCase();
  return (
    p === 'student' ||
    occ === 'student' ||
    (occ ? occ.includes('student') : false) ||
    role === 'student'
  );
};

