import React, { useState } from 'react';
import { dbService } from '../db/dbService';
import type { OnboardingData } from '../db/dbService';
import type { RoutineTask, Habit } from '../db/db';
import { reminderService } from '../services/reminderService';
import { 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Check, 
  Plus, 
  BellRing,
  ShieldCheck
} from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

type PersonaType = 
  | 'student' 
  | 'professional' 
  | 'entrepreneur' 
  | 'creative' 
  | 'homemaker' 
  | 'fitness' 
  | 'career_changer' 
  | 'other';

interface StarterPreset {
  habits: Array<{ label: string; cat: 'health' | 'learning' | 'productivity' | 'wellness'; time: string }>;
  taskSuggestion: { label: string; cat: RoutineTask['category']; time: string; duration: number };
  goalPlaceholder: string;
}

const PERSONA_PRESETS: Record<PersonaType, StarterPreset> = {
  student: {
    habits: [
      { label: 'Study for upcoming exams (90m)', cat: 'learning', time: '09:30 AM' },
      { label: 'Read academic material / 20 pages', cat: 'learning', time: '04:00 PM' },
      { label: 'Daily physical exercise or walk', cat: 'health', time: '06:00 PM' },
      { label: 'Sleep by 11:00 PM', cat: 'wellness', time: '11:00 PM' }
    ],
    taskSuggestion: { label: 'Exam preparation & problem practice', cat: 'learning', time: '10:00 AM', duration: 60 },
    goalPlaceholder: 'e.g. Score top percentile in semester exams'
  },
  professional: {
    habits: [
      { label: 'Morning deep work session (90m)', cat: 'productivity', time: '09:00 AM' },
      { label: 'Hydrate: Drink 2.5L water', cat: 'health', time: '08:00 AM' },
      { label: 'Evening walk & digital disconnect', cat: 'wellness', time: '07:00 PM' },
      { label: 'Daily planning & priority review', cat: 'productivity', time: '08:30 AM' }
    ],
    taskSuggestion: { label: 'High-priority project milestone', cat: 'career', time: '09:30 AM', duration: 60 },
    goalPlaceholder: 'e.g. Lead team deliverable & maintain work-life balance'
  },
  entrepreneur: {
    habits: [
      { label: 'Core business execution block (2h)', cat: 'productivity', time: '08:30 AM' },
      { label: 'Customer outreach & sales calls', cat: 'productivity', time: '02:00 PM' },
      { label: 'Physical workout / gym training', cat: 'health', time: '06:00 PM' },
      { label: 'Evening cash flow & metric review', cat: 'productivity', time: '08:30 PM' }
    ],
    taskSuggestion: { label: 'Strategic product / sales sprint', cat: 'career', time: '09:00 AM', duration: 90 },
    goalPlaceholder: 'e.g. Grow monthly revenue by 20%'
  },
  creative: {
    habits: [
      { label: 'Practice craft / studio block (60m)', cat: 'learning', time: '10:00 AM' },
      { label: 'Daily creative journaling & ideas', cat: 'wellness', time: '08:00 AM' },
      { label: 'Study masterworks & inspiration', cat: 'learning', time: '03:00 PM' },
      { label: 'Afternoon nature walk for clarity', cat: 'wellness', time: '05:30 PM' }
    ],
    taskSuggestion: { label: 'Work on personal creative project', cat: 'personal', time: '10:30 AM', duration: 60 },
    goalPlaceholder: 'e.g. Complete and publish original portfolio piece'
  },
  homemaker: {
    habits: [
      { label: 'Morning peaceful tea & mindfulness', cat: 'wellness', time: '07:00 AM' },
      { label: 'Nutritious meal prep & planning', cat: 'health', time: '11:00 AM' },
      { label: '30-minute fitness walk / yoga', cat: 'health', time: '05:00 PM' },
      { label: 'Evening reading / relaxing quiet time', cat: 'wellness', time: '09:30 PM' }
    ],
    taskSuggestion: { label: 'Daily household & family organization', cat: 'personal', time: '09:00 AM', duration: 45 },
    goalPlaceholder: 'e.g. Maintain active wellness & organized family schedule'
  },
  fitness: {
    habits: [
      { label: 'Workout / Training session (60m)', cat: 'health', time: '07:00 AM' },
      { label: 'Track daily nutrition & protein intake', cat: 'health', time: '01:00 PM' },
      { label: 'Drink 3.5L hydration throughout the day', cat: 'health', time: '08:00 AM' },
      { label: '8 hours restorative sleep', cat: 'health', time: '10:30 PM' }
    ],
    taskSuggestion: { label: 'Strength & conditioning training', cat: 'health', time: '07:30 AM', duration: 60 },
    goalPlaceholder: 'e.g. Run 10k in under 50 minutes / hit fitness target'
  },
  career_changer: {
    habits: [
      { label: 'Daily skill learning block (60m)', cat: 'learning', time: '08:30 AM' },
      { label: 'Build portfolio project / coursework', cat: 'learning', time: '02:00 PM' },
      { label: 'Industry networking & outreach', cat: 'productivity', time: '05:00 PM' },
      { label: 'Daily exercise & mental reset', cat: 'wellness', time: '06:30 PM' }
    ],
    taskSuggestion: { label: 'New career roadmap practice module', cat: 'learning', time: '09:00 AM', duration: 60 },
    goalPlaceholder: 'e.g. Complete certification & transition into new field'
  },
  other: {
    habits: [
      { label: 'Daily focused priority block (60m)', cat: 'productivity', time: '09:00 AM' },
      { label: 'Physical exercise / 30m walk', cat: 'health', time: '05:00 PM' },
      { label: 'Read inspiring book / 20 mins', cat: 'learning', time: '08:00 PM' },
      { label: 'Evening reflection & gratitude', cat: 'wellness', time: '10:00 PM' }
    ],
    taskSuggestion: { label: 'Daily priority focus block', cat: 'personal', time: '09:30 AM', duration: 45 },
    goalPlaceholder: 'e.g. Build strong daily consistency and habits'
  }
};

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;

  // Step 1: Persona & Schedule
  const [persona, setPersona] = useState<PersonaType>('student');
  const [customPersona, setCustomPersona] = useState('');
  const [wakeUpTime, setWakeUpTime] = useState('07:00 AM');
  const [sleepTime, setSleepTime] = useState('11:00 PM');
  const [userGoal, setUserGoal] = useState('');

  // Step 2: Habits & First Task (Dynamic per persona)
  const currentPreset = PERSONA_PRESETS[persona];
  const [selectedHabits, setSelectedHabits] = useState<Array<{ label: string; cat: Habit['category']; time: string }>>([
    { label: currentPreset.habits[0].label, cat: currentPreset.habits[0].cat, time: currentPreset.habits[0].time },
    { label: currentPreset.habits[1].label, cat: currentPreset.habits[1].cat, time: currentPreset.habits[1].time }
  ]);
  const [customHabitText, setCustomHabitText] = useState('');
  const [customHabitTime, setCustomHabitTime] = useState('08:00 AM');
  const [customHabitCat, setCustomHabitCat] = useState<Habit['category']>('health');

  const [taskLabel, setTaskLabel] = useState(currentPreset.taskSuggestion.label);
  const [taskTime, setTaskTime] = useState(currentPreset.taskSuggestion.time);
  const [taskDuration, setTaskDuration] = useState(currentPreset.taskSuggestion.duration);
  const [taskCategory, setTaskCategory] = useState<RoutineTask['category']>(currentPreset.taskSuggestion.cat);

  // Step 3: Language + Reminders
  const [preferredLanguage, setPreferredLanguage] = useState<'English' | 'Tamil'>('English');
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [leadMinutes, setLeadMinutes] = useState<number>(0);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(reminderService.getPermission());
  const [, setPermissionRequested] = useState(false);

  // When persona changes in Step 1, update default suggestions for Step 2
  const handleSelectPersona = (p: PersonaType) => {
    setPersona(p);
    const preset = PERSONA_PRESETS[p];
    setSelectedHabits([
      { label: preset.habits[0].label, cat: preset.habits[0].cat, time: preset.habits[0].time },
      { label: preset.habits[1].label, cat: preset.habits[1].cat, time: preset.habits[1].time }
    ]);
    setTaskLabel(preset.taskSuggestion.label);
    setTaskTime(preset.taskSuggestion.time);
    setTaskDuration(preset.taskSuggestion.duration);
    setTaskCategory(preset.taskSuggestion.cat);
  };

  const handleTogglePresetHabit = (presetHabit: { label: string; cat: Habit['category']; time: string }) => {
    const exists = selectedHabits.some(h => h.label === presetHabit.label);
    if (exists) {
      setSelectedHabits(prev => prev.filter(h => h.label !== presetHabit.label));
    } else {
      setSelectedHabits(prev => [...prev, presetHabit]);
    }
  };

  const handleAddCustomHabit = () => {
    if (!customHabitText.trim()) return;
    setSelectedHabits(prev => [
      ...prev,
      { label: customHabitText.trim(), cat: customHabitCat, time: customHabitTime }
    ]);
    setCustomHabitText('');
  };

  const handleRemoveHabit = (idx: number) => {
    setSelectedHabits(prev => prev.filter((_, i) => i !== idx));
  };

  const handleRequestPermission = async () => {
    const res = await reminderService.requestPermission();
    setNotificationPermission(res);
    setPermissionRequested(true);
    if (res === 'granted') {
      reminderService.sendNotification('🔔 Reminders Activated', {
        body: 'LifeOS will send timely notifications for your routine tasks and habits.'
      });
    }
  };

  const handleFinish = () => {
    const activeAccount = dbService.getCurrentUserAccount();
    if (!activeAccount) {
      onComplete();
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];

    // Build habits list from user's selections
    const initialHabits: Habit[] = selectedHabits.map((h, idx) => ({
      id: `h_${Date.now()}_${idx}`,
      label: h.label,
      category: h.cat,
      frequency: 'daily',
      time: h.time,
      streak: 0,
      bestStreak: 0,
      history: [],
      riskLevel: 'low',
      reminderEnabled: remindersEnabled
    }));

    // Build first routine task
    const resolvedTaskLabel = taskLabel.trim() || 'Daily Priority Routine';
    const initialTask: RoutineTask = {
      id: `task_${Date.now()}_init`,
      label: resolvedTaskLabel,
      title: resolvedTaskLabel,
      time: taskTime,
      category: taskCategory,
      duration: taskDuration,
      priority: 'high',
      completed: false,
      status: 'todo',
      skipped: false,
      mandatory: true,
      reminderEnabled: remindersEnabled,
      dueDate: todayStr,
      labels: [],
      subtasks: [],
      xpReward: 50
    };

    const occupationLabel = persona === 'other' && customPersona.trim() 
      ? customPersona.trim() 
      : persona.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase());

    const userData = activeAccount.data;
    userData.habits = initialHabits;
    userData.dailyRoutines = {
      [todayStr]: {
        date: todayStr,
        tasks: [initialTask],
        overallStatus: 'normal'
      }
    };

    // If user provided a custom goal, store it verbatim; otherwise leave empty array so prompt state renders
    if (userGoal.trim()) {
      userData.goals = [
        {
          id: `g_${Date.now()}`,
          label: userGoal.trim(),
          category: taskCategory === 'health' ? 'fitness' : taskCategory === 'learning' ? 'learning' : 'career',
          progress: 5,
          targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          successProbability: 80,
          nextSteps: ['Maintain daily habit consistency', 'Track weekly milestones'],
          milestones: [{ id: 'm_init', label: 'Launch daily routine tracker', completed: true }]
        }
      ];
    } else {
      userData.goals = [];
    }

    userData.user.role = persona;
    userData.settings = {
      reminders: {
        enabled: remindersEnabled,
        leadMinutes,
        soundEnabled: true,
        permissionRequested: true
      }
    };

    const onboardingPayload: OnboardingData = {
      personal: {
        age: 24,
        gender: 'Not specified',
        country: 'Global',
        language: preferredLanguage,
        occupation: occupationLabel,
        persona: persona,
        education: 'Self-Tracker',
        availableTime: '60_120',
        wakeUpTime,
        sleepTime
      },
      goals: {
        career: userGoal.trim(),
        learning: '',
        health: '',
        financial: '',
        personal: ''
      },
      health: {
        height: 170,
        weight: 65,
        activityLevel: 'moderate',
        sleepSchedule: `${sleepTime} - ${wakeUpTime}`,
        foodPreference: 'Standard',
        allergies: 'None'
      },
      finance: { monthlyIncome: 0, monthlyExpenses: 0, savingsTarget: 0, investmentExperience: 'beginner' },
      learning: { interests: [], skills: [], currentTopics: [], targetSkills: [], learningStyle: 'visual' },
      preferences: { theme: 'dark', notifications: remindersEnabled ? 'all' : 'none' }
    };

    dbService.updateCurrentUserData(userData);
    dbService.saveOnboarding(onboardingPayload);
    onComplete();
  };

  const personaOptions: Array<{ id: PersonaType; label: string; icon: string; desc: string }> = [
    { id: 'student', label: 'Student', icon: '🎓', desc: 'Studies, exams, academic routines' },
    { id: 'professional', label: 'Working Professional', icon: '💼', desc: 'Deep work, meetings, balance' },
    { id: 'entrepreneur', label: 'Entrepreneur / Founder', icon: '🚀', desc: 'Execution, outreach, strategy' },
    { id: 'creative', label: 'Creative / Artist', icon: '🎨', desc: 'Studio craft, ideas, practice' },
    { id: 'homemaker', label: 'Homemaker / Parent', icon: '🏡', desc: 'Family logistics, wellness, time' },
    { id: 'fitness', label: 'Fitness-Focused', icon: '🏋️', desc: 'Training, macros, hydration' },
    { id: 'career_changer', label: 'Career Changer', icon: '⚡', desc: 'Upskilling, portfolio, networking' },
    { id: 'other', label: 'Other', icon: '✨', desc: 'Custom lifestyle & habits' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative'
    }}>
      <div className="glass-card glow-violet" style={{
        width: '100%',
        maxWidth: '660px',
        padding: '36px',
        border: '1px solid var(--border-color-hover)',
        borderRadius: '24px',
        background: 'rgba(17, 19, 31, 0.94)',
        backdropFilter: 'blur(16px)'
      }}>
        {/* Step progress header */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '34px', height: '34px', borderRadius: '10px',
                background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <Sparkles size={18} color="#fff" />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Personalize Your Self-Tracker</h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Step {step} of {totalSteps}</span>
              </div>
            </div>
            <span className="pill pill-primary" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
              {step === 1 ? '1. About You' : step === 2 ? '2. Habits & Plan' : '3. Language & Reminders'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                style={{
                  flex: 1,
                  height: '5px',
                  borderRadius: '3px',
                  background: s <= step ? 'var(--grad-primary)' : 'rgba(255,255,255,0.08)',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: WHAT BEST DESCRIBES YOU */}
        {step === 1 && (
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px' }}>What best describes you right now?</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '20px' }}>
              We will tailor your starter habits and daily plan suggestions to match your life context.
            </p>

            {/* Persona grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(135px, 1fr))', gap: '10px', marginBottom: '20px' }}>
              {personaOptions.map((opt) => {
                const isSelected = persona === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectPersona(opt.id)}
                    style={{
                      padding: '12px 10px',
                      borderRadius: '12px',
                      border: '1px solid',
                      borderColor: isSelected ? 'var(--secondary)' : 'var(--border-color)',
                      background: isSelected ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255,255,255,0.02)',
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>{opt.icon}</span>
                    <strong style={{ fontSize: '0.8rem', color: isSelected ? '#fff' : 'var(--text-main)', display: 'block' }}>
                      {opt.label}
                    </strong>
                  </button>
                );
              })}
            </div>

            {persona === 'other' && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px' }}>
                  Describe your occupation / lifestyle
                </label>
                <input
                  type="text"
                  value={customPersona}
                  onChange={(e) => setCustomPersona(e.target.value)}
                  placeholder="e.g., Freelance Photographer / Athlete"
                  className="input-field"
                  style={{ width: '100%', padding: '10px 12px', fontSize: '0.85rem' }}
                />
              </div>
            )}

            {/* Daily Schedule Times */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px' }}>
                  Typical Wake-up Time
                </label>
                <input
                  type="text"
                  value={wakeUpTime}
                  onChange={(e) => setWakeUpTime(e.target.value)}
                  placeholder="07:00 AM"
                  className="input-field"
                  style={{ width: '100%', padding: '10px 12px', fontSize: '0.85rem' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px' }}>
                  Typical Bed Time
                </label>
                <input
                  type="text"
                  value={sleepTime}
                  onChange={(e) => setSleepTime(e.target.value)}
                  placeholder="11:00 PM"
                  className="input-field"
                  style={{ width: '100%', padding: '10px 12px', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            {/* Optional Primary Goal */}
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-sub)', display: 'block', marginBottom: '4px' }}>
                Primary Focus or Goal <span style={{ color: 'var(--text-muted)' }}>(Optional — leave blank to set later)</span>
              </label>
              <input
                type="text"
                value={userGoal}
                onChange={(e) => setUserGoal(e.target.value)}
                placeholder={currentPreset.goalPlaceholder}
                className="input-field"
                style={{ width: '100%', padding: '10px 12px', fontSize: '0.9rem' }}
              />
            </div>
          </div>
        )}

        {/* STEP 2: HABITS & ROUTINE TASK */}
        {step === 2 && (
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px' }}>
              Select Starter Habits & First Task
            </h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '16px' }}>
              Tap suggestions tailored for <strong>{personaOptions.find(p => p.id === persona)?.label}</strong> or add your own.
            </p>

            {/* Preset Suggestions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {currentPreset.habits.map((item) => {
                const isSelected = selectedHabits.some(h => h.label === item.label);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleTogglePresetHabit(item)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: '1px solid',
                      borderColor: isSelected ? 'var(--secondary)' : 'var(--border-color)',
                      background: isSelected ? 'rgba(139, 92, 246, 0.12)' : 'rgba(255,255,255,0.02)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      color: '#fff',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '18px', height: '18px', borderRadius: '4px',
                        border: '2px solid',
                        borderColor: isSelected ? 'var(--secondary)' : 'var(--text-sub)',
                        background: isSelected ? 'var(--secondary)' : 'none',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        {isSelected && <Check size={12} strokeWidth={3} color="#fff" />}
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.label}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>⏱️ {item.time}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Habit input */}
            <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '20px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px', fontWeight: 600 }}>
                + Add Custom Habit
              </span>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={customHabitText}
                  onChange={(e) => setCustomHabitText(e.target.value)}
                  placeholder="e.g. Read 15 mins"
                  className="input-field"
                  style={{ flex: 2, minWidth: '160px', padding: '8px 12px', fontSize: '0.85rem' }}
                />
                <input
                  type="text"
                  value={customHabitTime}
                  onChange={(e) => setCustomHabitTime(e.target.value)}
                  placeholder="08:00 AM"
                  className="input-field"
                  style={{ width: '90px', padding: '8px 10px', fontSize: '0.85rem' }}
                />
                <select
                  value={customHabitCat}
                  onChange={(e) => setCustomHabitCat(e.target.value as Habit['category'])}
                  className="input-field"
                  style={{ width: '110px', padding: '8px 8px', fontSize: '0.825rem' }}
                >
                  <option value="health">Health</option>
                  <option value="learning">Learning</option>
                  <option value="productivity">Productivity</option>
                  <option value="wellness">Wellness</option>
                </select>
                <button
                  type="button"
                  onClick={handleAddCustomHabit}
                  className="btn btn-secondary"
                  style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                >
                  <Plus size={14} /> Add
                </button>
              </div>
            </div>

            {/* First Task Section */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', display: 'block', marginBottom: '8px' }}>
                First Scheduled Task for Today's Plan
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                <input
                  type="text"
                  value={taskLabel}
                  onChange={(e) => setTaskLabel(e.target.value)}
                  placeholder="e.g., Focus Work Block"
                  className="input-field"
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                />
                <input
                  type="text"
                  value={taskTime}
                  onChange={(e) => setTaskTime(e.target.value)}
                  placeholder="09:30 AM"
                  className="input-field"
                  style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                />
                <input
                  type="number"
                  min="5"
                  max="240"
                  value={taskDuration}
                  onChange={(e) => setTaskDuration(parseInt(e.target.value) || 30)}
                  className="input-field"
                  style={{ padding: '8px 10px', fontSize: '0.85rem' }}
                  title="Duration in minutes"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: LANGUAGE + REMINDERS */}
        {step === 3 && (
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '6px' }}>Language & Reminders</h3>
            <p style={{ color: 'var(--text-sub)', fontSize: '0.875rem', marginBottom: '20px' }}>
              Choose your preferred language and when to receive notifications.
            </p>

            {/* Language selector */}
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>🌐 Preferred Language</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {(['English', 'Tamil'] as const).map(lng => (
                  <button key={lng} type="button" onClick={() => setPreferredLanguage(lng)}
                    style={{ padding: '12px', borderRadius: '10px', border: '1px solid', borderColor: preferredLanguage === lng ? 'var(--secondary)' : 'var(--border-color)', background: preferredLanguage === lng ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', color: '#fff', fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    {preferredLanguage === lng && <Check size={14} color="var(--secondary)" />}
                    {lng === 'Tamil' ? 'தமிழ் (Tamil)' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification timing */}
            <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>🔔 Notification Timing</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Default for all tasks and habits — you can override per-item later.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { val: 0,  label: 'Notify exactly at task time' },
                  { val: 5,  label: 'Notify 5 minutes before' },
                  { val: 10, label: 'Notify 10 minutes before' }
                ].map(opt => (
                  <button key={opt.val} type="button" onClick={() => setLeadMinutes(opt.val)}
                    style={{ padding: '10px 14px', borderRadius: '10px', border: '1px solid', borderColor: leadMinutes === opt.val ? 'var(--secondary)' : 'var(--border-color)', background: leadMinutes === opt.val ? 'rgba(139,92,246,0.12)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', color: '#fff', fontSize: '0.875rem', fontWeight: leadMinutes === opt.val ? 700 : 400, display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid', borderColor: leadMinutes === opt.val ? 'var(--secondary)' : 'var(--text-sub)', background: leadMinutes === opt.val ? 'var(--secondary)' : 'none', flexShrink: 0 }} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Browser permission */}
            <div style={{ padding: '20px', borderRadius: '14px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BellRing size={20} color="var(--secondary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff' }}>Desktop & Browser Notifications</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>
                      Status: <strong style={{ color: notificationPermission === 'granted' ? 'var(--success)' : '#f59e0b' }}>
                        {notificationPermission.toUpperCase()}
                      </strong>
                    </span>
                  </div>
                </div>
                {notificationPermission !== 'granted' && (
                  <button type="button" onClick={handleRequestPermission} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                    Allow Notifications
                  </button>
                )}
              </div>
              {notificationPermission === 'granted' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '0.85rem' }}>
                  <ShieldCheck size={16} />
                  <span>Real browser alerts are active and ready!</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', display: 'block' }}>Enable Routine Reminders</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Trigger notifications when tasks & habits are due</span>
              </div>
              <input type="checkbox" checked={remindersEnabled} onChange={e => setRemindersEnabled(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--secondary)', cursor: 'pointer' }} />
            </div>
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px' }}>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(s => s - 1)}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <ChevronLeft size={16} /> Back
            </button>
          ) : <div />}

          {step < totalSteps ? (
            <button
              type="button"
              onClick={() => setStep(s => s + 1)}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              Next Step <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', fontWeight: 700 }}
            >
              <Check size={18} /> Launch Tracker
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default Onboarding;
