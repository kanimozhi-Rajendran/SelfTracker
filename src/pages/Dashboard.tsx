import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Smile, 
  Zap, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight, 
  HelpCircle,
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import type { LifeOSData, Habit, Goal } from '../db/db';
import { calculateLifeScore } from '../db/db';
import { dbService } from '../db/dbService';

interface DashboardProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  setActiveTab: (tab: string) => void;
  awardXp: (xp: number, message: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, setData, setActiveTab, awardXp }) => {
  const score = calculateLifeScore(data);
  const today = new Date().toISOString().split('T')[0];
  const todayLog = data.dailyLogs[today] || {
    date: today,
    waterIntake: 0,
    sleepHours: 7,
    workoutMinutes: 0,
    mood: 'Neutral',
    energy: 6,
    habitsCompleted: []
  };

  // Get greeting based on time of day
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good morning';
    if (hrs < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Quick Mood Toggle
  const handleMoodSelect = (mood: 'Excellent' | 'Good' | 'Neutral' | 'Tired' | 'Stressed') => {
    const updated = { ...data };
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog, mood };
    } else {
      updated.dailyLogs[today].mood = mood;
    }
    setData(updated);
    awardXp(10, `Logged mood as ${mood}`);
  };

  // Quick Energy Selector
  const handleEnergyChange = (val: number) => {
    const updated = { ...data };
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog, energy: val };
    } else {
      updated.dailyLogs[today].energy = val;
    }
    setData(updated);
  };

  // Toggle habit directly from dashboard
  const toggleHabit = (habitId: string) => {
    const updated = { ...data };
    const log = updated.dailyLogs[today] || { ...todayLog };
    const index = log.habitsCompleted.indexOf(habitId);
    
    // Find the habit to update streaks
    const habit = updated.habits.find(h => h.id === habitId);
    if (!habit) return;

    if (index > -1) {
      // Remove completion
      log.habitsCompleted.splice(index, 1);
      habit.streak = Math.max(0, habit.streak - 1);
      const histIdx = habit.history.indexOf(today);
      if (histIdx > -1) habit.history.splice(histIdx, 1);
    } else {
      // Add completion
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

    updated.dailyLogs[today] = log;
    setData(updated);
  };

  // Active goals list (first 2)
  const activeGoals = data.goals.slice(0, 2);

  // Dynamic AI Briefing state
  const [aiBriefing, setAiBriefing] = useState<string>('');
  const [loadingBrief, setLoadingBrief] = useState(false);

  useEffect(() => {
    const loadBrief = async () => {
      const account = dbService.getCurrentUserAccount();
      if (!account) return;

      const key = dbService.getOpenAiKey();
      if (key) {
        setLoadingBrief(true);
        try {
          const { aiService } = await import('../services/aiService');
          const systemPrompt = "You are a cybernetic LifeOS digital twin. Output a motivating, brief 3-sentence daily briefing summarizing their status, goals, and wellness.";
          const userPrompt = `Name: ${account.name}, Onboarding: ${JSON.stringify(account.onboarding)}, Habits: ${JSON.stringify(data.habits)}, Goals: ${JSON.stringify(data.goals)}`;
          const brief = await aiService.callOpenAi(systemPrompt, userPrompt, key);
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

  const getAiBriefingFallback = () => {
    if (aiBriefing) return aiBriefing;
    const account = dbService.getCurrentUserAccount();
    if (!account || !account.onboarding) {
      return "Welcome back! Your digital twin is tracking your daily metrics. Log your mood, habits, and tasks to synthesize dynamic daily recommendations.";
    }
    const { personal, goals, health } = account.onboarding;
    return `Systems synchronized, ${account.name}. Operating in ${personal.country} as an active ${personal.occupation}. Your primary vector is to: "${goals.career}". Biometrics report: weight is stable at ${health.weight}kg, with activity level: ${health.activityLevel}. Focus parameters target your next study blocks. Ensure screen shutdown meets your scheduled sleep window (${health.sleepSchedule}) to prevent cognitive burnout.`;
  };

  // recommendations derived from Twin
  const recommendations = [
    {
      id: 'rec1',
      text: data.habits.length > 0 
        ? `Completing ${data.habits[0].label} today maintains your streak and stabilizes your FAANG success forecast.`
        : "Initialize more habits in the habits tab to build your daily streaks.",
      type: 'priority',
      badge: 'Placement Twin'
    },
    {
      id: 'rec2',
      text: "Water intake is currently logged. Drink another 1.5L before 10 PM to maximize biometric parameters.",
      type: 'warning',
      badge: 'Biometric Log'
    },
    {
      id: 'rec3',
      text: "Burnout diagnostic alerts active. Schedule a 15-minute meditation block between study sessions.",
      type: 'info',
      badge: 'Mental Wellness'
    }
  ];

  return (
    <div>
      {/* Top Banner Greeting */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>
            {getGreeting()}, <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{data.user.name}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            Ready to optimize today's parameters? All systems operating within normal boundaries.
          </p>
        </div>
        <div className="glass-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Flame color="#ef4444" fill="#ef4444" size={20} />
          <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Streak: {data.habits.reduce((acc, h) => Math.max(acc, h.streak), 0)} Days</span>
        </div>
      </div>

      {/* AI Daily Briefing Box */}
      <div className="glass-card pulse-glow-purple" style={{ padding: '24px', marginBottom: '32px', border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139, 92, 246, 0.03)' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles color="var(--secondary)" size={20} />
          AI Daily Briefing
        </h3>
        <p style={{ color: 'var(--text-main)', fontSize: '1rem', lineHeight: '1.6', fontStyle: 'italic' }}>
          {loadingBrief ? 'Synthesizing twin parameters...' : getAiBriefingFallback()}
        </p>
      </div>

      {/* Main Grid Dashboard */}
      <div className="grid-3" style={{ marginBottom: '32px' }}>
        
        {/* Life Score Gauge */}
        <div className="glass-card pulse-glow-purple" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>Unified Life Score</h3>
              <TrendingUp color="var(--secondary)" size={20} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', margin: '16px 0' }}>
              <span style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1, color: '#fff' }}>{score.overall}</span>
              <span style={{ fontSize: '1.5rem', color: 'var(--secondary)', fontWeight: 'bold' }}>/100</span>
            </div>
          </div>
          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Your score is up <span style={{ color: 'var(--success)', fontWeight: '600' }}>+4%</span> from last week. Learning & productivity categories are driving current gains.
            </p>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setActiveTab('lifescore')}>
              Analyze Engine <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Mood & Energy Snapshot */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Biometric Snapshots</h3>
          
          <div style={{ marginBottom: '20px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>Current Mood State</span>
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
              <span>Energy Index</span>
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
              <span>Depleted</span>
              <span>Optimal</span>
            </div>
          </div>
        </div>

        {/* Daily Habits Quick Checklist */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '16px' }}>Daily Habit Command</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {data.habits.slice(0, 4).map((h) => {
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
            })}
          </div>
        </div>

      </div>

      {/* Twin Recommendations & Goals */}
      <div className="grid-2">
        {/* Digital Twin AI Insights */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap color="var(--accent)" size={20} />
            AI Digital Twin Recommendations
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recommendations.map((rec, i) => (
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
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Active Goals Command</h3>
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
                    <span>Milestones: {g.milestones.filter(m => m.completed).length}/{g.milestones.length}</span>
                    <span>Success probability: <span style={{ color: g.successProbability > 80 ? 'var(--success)' : 'var(--warning)', fontWeight: 'bold' }}>{g.successProbability}%</span></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%', marginTop: '16px' }} onClick={() => setActiveTab('goals')}>
            Open Goal Control <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
