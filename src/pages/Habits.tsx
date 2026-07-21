import React, { useState } from 'react';
import { 
  Flame, 
  Plus, 
  Trash2, 
  TrendingUp, 
  AlertTriangle, 
  Award,
  Sparkles,
  Search,
  PlusCircle
} from 'lucide-react';
import type { LifeOSData, Habit } from '../db/db';

interface HabitsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

export const Habits: React.FC<HabitsProps> = ({ data, setData, awardXp }) => {
  const [activeFrequency, setActiveFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showAddDrawer, setShowAddDrawer] = useState(false);
  
  // Add form fields
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<Habit['category']>('health');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');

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

  const filteredHabits = data.habits.filter(h => h.frequency === activeFrequency);

  // Toggle habit completion state
  const handleToggleHabit = (habitId: string) => {
    const updated = { ...data };
    
    // Ensure dailyLog exists
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog };
    }
    
    const habitsCompleted = [...updated.dailyLogs[today].habitsCompleted];
    const index = habitsCompleted.indexOf(habitId);
    
    const habit = updated.habits.find(h => h.id === habitId);
    if (!habit) return;

    if (index > -1) {
      // Remove
      habitsCompleted.splice(index, 1);
      habit.streak = Math.max(0, habit.streak - 1);
      const histIdx = habit.history.indexOf(today);
      if (histIdx > -1) habit.history.splice(histIdx, 1);
    } else {
      // Complete
      habitsCompleted.push(habitId);
      habit.streak += 1;
      if (habit.streak > habit.bestStreak) {
        habit.bestStreak = habit.streak;
      }
      if (!habit.history.includes(today)) {
        habit.history.push(today);
      }
      awardXp(50, `Completed: ${habit.label}`);
    }

    updated.dailyLogs[today].habitsCompleted = habitsCompleted;
    setData(updated);
  };

  // Add a new habit
  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    const newHabit: Habit = {
      id: `h_${Date.now()}`,
      label,
      category,
      frequency,
      streak: 0,
      bestStreak: 0,
      history: [],
      riskLevel: 'low'
    };

    const updated = { ...data };
    updated.habits.push(newHabit);
    setData(updated);
    
    // Reset Form
    setLabel('');
    setShowAddDrawer(false);
    awardXp(100, `Added new habit: ${label}`);
  };

  // Delete habit
  const handleDeleteHabit = (id: string) => {
    const updated = { ...data };
    updated.habits = updated.habits.filter(h => h.id !== id);
    setData(updated);
  };

  // Check which habits are at risk of streak breaking (e.g. riskLevel is high)
  const atRiskHabits = data.habits.filter(h => h.riskLevel === 'high' || h.riskLevel === 'medium');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Habit Intelligence</h1>
          <p style={{ color: 'var(--text-muted)' }}>Continuous consistency metrics, feedback loops, and auto-risk detection diagnostics.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddDrawer(true)}>
          <Plus size={16} /> Deploy Habit
        </button>
      </div>

      {/* Habits At Risk Panel */}
      {atRiskHabits.length > 0 && (
        <div className="glass-card" style={{ borderLeft: '4px solid var(--danger)', marginBottom: '24px', background: 'rgba(239,68,68,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <AlertTriangle color="var(--danger)" size={18} />
            <h4 style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Consistency Anomaly Detected</h4>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {atRiskHabits.map(h => (
              <div 
                key={h.id} 
                style={{ 
                  background: 'rgba(255,255,255,0.02)', 
                  border: '1px solid rgba(239,68,68,0.2)', 
                  padding: '8px 12px', 
                  borderRadius: '8px', 
                  fontSize: '0.85rem'
                }}
              >
                ⚠️ <strong>{h.label}</strong>: Streak ({h.streak}d) is at risk. Missed completion target.
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs list */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px', paddingBottom: '2px' }}>
        {(['daily', 'weekly', 'monthly'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveFrequency(tab)}
            style={{
              padding: '8px 16px',
              background: 'none',
              border: 'none',
              borderBottom: activeFrequency === tab ? '2px solid var(--secondary)' : 'none',
              color: activeFrequency === tab ? '#fff' : 'var(--text-muted)',
              fontWeight: activeFrequency === tab ? 'bold' : 'normal',
              cursor: 'pointer',
              textTransform: 'capitalize',
              fontSize: '0.95rem'
            }}
          >
            {tab} Routine
          </button>
        ))}
      </div>

      {/* Drawer overlay */}
      {showAddDrawer && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <div className="glass-card" style={{ width: '450px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Deploy New Biometric Habit</h3>
            
            <form onSubmit={handleAddHabit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Habit Label</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Advanced System Design Practice" 
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Category</label>
                  <select 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value as Habit['category'])}
                    className="form-input"
                  >
                    <option value="health">Health</option>
                    <option value="productivity">Productivity</option>
                    <option value="finance">Finance</option>
                    <option value="learning">Learning</option>
                    <option value="wellness">Mental Wellness</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Frequency</label>
                  <select 
                    value={frequency} 
                    onChange={(e) => setFrequency(e.target.value as any)}
                    className="form-input"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Initialize Parameter</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddDrawer(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Habit List cards */}
      <div className="grid-2">
        {filteredHabits.map(h => {
          const isCompletedToday = todayLog.habitsCompleted.includes(h.id);
          
          // Calculate historical rate
          const completionRate = h.history.length > 0 
            ? Math.round((h.history.length / 30) * 100) 
            : 0;

          return (
            <div key={h.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div>
                    <span className={`pill pill-${h.category}`} style={{ fontSize: '0.65rem' }}>
                      {h.category}
                    </span>
                    <h3 style={{ fontSize: '1.15rem', marginTop: '6px', fontWeight: 'bold' }}>{h.label}</h3>
                  </div>
                  <button 
                    onClick={() => handleDeleteHabit(h.id)} 
                    style={{ background: 'none', border: 'none', color: 'var(--text-sub)', cursor: 'pointer', transition: 'var(--transition)' }}
                    title="Delete habit"
                  >
                    <Trash2 size={16} hover-color="var(--danger)" />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '20px', margin: '16px 0' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Current Streak</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Flame size={18} color="var(--warning)" fill="var(--warning)" /> {h.streak} days
                    </span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Best Streak</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Award size={18} color="var(--secondary)" /> {h.bestStreak} days
                    </span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>30d Consistency</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <TrendingUp size={18} color="var(--accent)" /> {completionRate}%
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                <button 
                  onClick={() => handleToggleHabit(h.id)}
                  className="btn" 
                  style={{ 
                    flex: 1, 
                    background: isCompletedToday ? 'rgba(16,185,129,0.15)' : 'var(--grad-primary)', 
                    color: isCompletedToday ? 'var(--success)' : '#fff',
                    border: isCompletedToday ? '1px solid rgba(16,185,129,0.3)' : 'none'
                  }}
                >
                  {isCompletedToday ? '✓ Logged Complete Today' : 'Trigger Log Completion'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default Habits;
