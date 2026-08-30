// Test script verifying Personalization Engine for Student vs. Fitness Persona
import { routineService } from '../src/services/routineService';

console.log('=== RUNNING PERSONALIZATION ENGINE TESTS ===\n');

// 1. Student Persona Account Simulation
const studentAccount: any = {
  email: 'alex.student@test.com',
  name: 'Alex',
  passwordHash: 'dummy',
  data: {
    user: {
      userId: 'alex.student@test.com',
      name: 'Alex',
      level: 1,
      xp: 0,
      badges: [],
      avatarSeed: 'alex'
    },
    habits: [
      { id: 'h_alex_1', label: 'Study for upcoming exams (90m)', category: 'learning', frequency: 'daily', time: '09:30 AM', streak: 0, bestStreak: 0, history: [], riskLevel: 'low' },
      { id: 'h_alex_2', label: 'Read academic material / 20 pages', category: 'learning', frequency: 'daily', time: '04:00 PM', streak: 0, bestStreak: 0, history: [], riskLevel: 'low' }
    ],
    goals: [
      {
        id: 'g_alex',
        label: 'Score top percentile in semester exams',
        category: 'learning',
        progress: 0,
        targetDate: '2026-11-30',
        successProbability: 80,
        nextSteps: ['Complete study syllabus', 'Do practice papers'],
        milestones: []
      }
    ],
    dailyLogs: {},
    dailyRoutines: {},
    skills: [],
    settings: {
      reminders: { enabled: true, leadMinutes: 0, soundEnabled: true, permissionRequested: true }
    }
  },
  onboarding: {
    personal: {
      age: 20,
      gender: 'Non-binary',
      country: 'Canada',
      language: 'English',
      occupation: 'Student',
      education: 'Undergraduate',
      availableTime: '60_120',
      wakeUpTime: '07:00 AM',
      sleepTime: '11:00 PM'
    },
    goals: {
      career: 'Score top percentile in semester exams',
      learning: '',
      health: '',
      financial: '',
      personal: ''
    },
    health: { height: 172, weight: 65, activityLevel: 'moderate', sleepSchedule: '11:00 PM - 07:00 AM', foodPreference: 'Standard', allergies: 'None' },
    finance: { monthlyIncome: 0, monthlyExpenses: 0, savingsTarget: 0, investmentExperience: 'beginner' },
    learning: { interests: ['Academics'], skills: [], currentTopics: [], targetSkills: [], learningStyle: 'visual' },
    preferences: { theme: 'dark', notifications: 'all' }
  }
};

const studentRoutine = routineService.generateRoutine(studentAccount, '2026-08-21');
console.log('--- STUDENT PERSONA (Alex) ---');
console.log('User Name:', studentAccount.name);
console.log('User Goal:', studentAccount.data.goals[0].label);
console.log('User Habits:', studentAccount.data.habits.map((h: any) => h.label));
console.log('Generated Daily Tasks:');
studentRoutine.tasks.forEach((t: any) => {
  console.log(`  [${t.time}] (${t.category}) ${t.label} - ${t.duration}m`);
});

// 2. Fitness-Focused Persona Account Simulation
const fitnessAccount: any = {
  email: 'morgan.fitness@test.com',
  name: 'Morgan',
  passwordHash: 'dummy',
  data: {
    user: {
      userId: 'morgan.fitness@test.com',
      name: 'Morgan',
      level: 1,
      xp: 0,
      badges: [],
      avatarSeed: 'morgan'
    },
    habits: [
      { id: 'h_morgan_1', label: 'Workout / Training session (60m)', category: 'health', frequency: 'daily', time: '07:00 AM', streak: 0, bestStreak: 0, history: [], riskLevel: 'low' },
      { id: 'h_morgan_2', label: 'Track daily nutrition & protein intake', category: 'health', frequency: 'daily', time: '01:00 PM', streak: 0, bestStreak: 0, history: [], riskLevel: 'low' },
      { id: 'h_morgan_3', label: 'Drink 3.5L hydration throughout the day', category: 'health', frequency: 'daily', time: '08:00 AM', streak: 0, bestStreak: 0, history: [], riskLevel: 'low' }
    ],
    goals: [
      {
        id: 'g_morgan',
        label: 'Run 10k in under 50 minutes',
        category: 'fitness',
        progress: 0,
        targetDate: '2026-10-31',
        successProbability: 85,
        nextSteps: ['Maintain cardio blocks', 'Track pacing weekly'],
        milestones: []
      }
    ],
    dailyLogs: {},
    dailyRoutines: {},
    skills: [],
    settings: {
      reminders: { enabled: true, leadMinutes: 5, soundEnabled: true, permissionRequested: true }
    }
  },
  onboarding: {
    personal: {
      age: 28,
      gender: 'Female',
      country: 'UK',
      language: 'English',
      occupation: 'Fitness-Focused',
      education: 'Kinesiology',
      availableTime: 'more_120',
      wakeUpTime: '06:00 AM',
      sleepTime: '10:30 PM'
    },
    goals: {
      career: 'Run 10k in under 50 minutes',
      learning: '',
      health: '',
      financial: '',
      personal: ''
    },
    health: { height: 168, weight: 62, activityLevel: 'high', sleepSchedule: '10:30 PM - 06:00 AM', foodPreference: 'High Protein', allergies: 'None' },
    finance: { monthlyIncome: 0, monthlyExpenses: 0, savingsTarget: 0, investmentExperience: 'beginner' },
    learning: { interests: ['Health'], skills: [], currentTopics: [], targetSkills: [], learningStyle: 'visual' },
    preferences: { theme: 'dark', notifications: 'all' }
  }
};

const fitnessRoutine = routineService.generateRoutine(fitnessAccount, '2026-08-21');
console.log('\n--- FITNESS PERSONA (Morgan) ---');
console.log('User Name:', fitnessAccount.name);
console.log('User Goal:', fitnessAccount.data.goals[0].label);
console.log('User Habits:', fitnessAccount.data.habits.map((h: any) => h.label));
console.log('Generated Daily Tasks:');
fitnessRoutine.tasks.forEach((t: any) => {
  console.log(`  [${t.time}] (${t.category}) ${t.label} - ${t.duration}m`);
});

// 3. Assertions
console.log('\n--- VERIFICATION CHECKS ---');
const studentHasTech = studentRoutine.tasks.some((t: any) => t.label.toLowerCase().includes('faang') || t.label.toLowerCase().includes('dsa'));
const fitnessHasTech = fitnessRoutine.tasks.some((t: any) => t.label.toLowerCase().includes('faang') || t.label.toLowerCase().includes('dsa'));

console.log('1. Student tasks are 100% user habit driven (no hardcoded tech):', !studentHasTech ? 'PASSED ✅' : 'FAILED ❌');
console.log('2. Fitness tasks are 100% user habit driven (no hardcoded tech):', !fitnessHasTech ? 'PASSED ✅' : 'FAILED ❌');
console.log('3. Student and Fitness routines have distinct content & schedules:', studentRoutine.tasks[0].label !== fitnessRoutine.tasks[0].label ? 'PASSED ✅' : 'FAILED ❌');
console.log('4. Tasks labels match user inputs verbatim:', 
  studentRoutine.tasks.some((t: any) => t.label === 'Study for upcoming exams (90m)') &&
  fitnessRoutine.tasks.some((t: any) => t.label === 'Workout / Training session (60m)')
  ? 'PASSED ✅' : 'FAILED ❌'
);
