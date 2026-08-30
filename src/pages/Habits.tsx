import React, { useState } from 'react';
import { Flame, Plus, Trash2, TrendingUp, AlertTriangle, Award } from 'lucide-react';
import type { LifeOSData, Habit } from '../db/db';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface HabitsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
  lang: Language;
}

export const Habits: React.FC<HabitsProps> = ({ data, setData, awardXp, lang }) => {
  const [activeFrequency, setActiveFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showAddDrawer, setShowAddDrawer] = useState(false);
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<Habit['category']>('health');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const today = new Date().toISOString().split('T')[0];
  const todayLog = data.dailyLogs[today] || { date: today, waterIntake: 0, sleepHours: 7, workoutMinutes: 0, mood: 'Neutral', energy: 6, habitsCompleted: [] };

  const filteredHabits = data.habits.filter(h => h.frequency === activeFrequency);
  const atRiskHabits = data.habits.filter(h => h.riskLevel === 'high' || h.riskLevel === 'medium');

  const handleToggleHabit = (habitId: string) => {
    const updated = { ...data };
    if (!updated.dailyLogs[today]) updated.dailyLogs[today] = { ...todayLog };
    const habitsCompleted = [...updated.dailyLogs[today].habitsCompleted];
    const index = habitsCompleted.indexOf(habitId);
    const habit = updated.habits.find(h => h.id === habitId);
    if (!habit) return;
    if (index > -1) {
      habitsCompleted.splice(index, 1);
      habit.streak = Math.max(0, habit.streak - 1);
      const hi = habit.history.indexOf(today);
      if (hi > -1) habit.history.splice(hi, 1);
    } else {
      habitsCompleted.push(habitId);
      habit.streak += 1;
      if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
      if (!habit.history.includes(today)) habit.history.push(today);
      awardXp(50, `Completed: ${habit.label}`);
    }
    updated.dailyLogs[today].habitsCompleted = habitsCompleted;
    setData(updated);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    const newHabit: Habit = { id: `h_${Date.now()}`, label, category, frequency, streak: 0, bestStreak: 0, history: [], riskLevel: 'low' };
    const updated = { ...data };
    updated.habits.push(newHabit);
    setData(updated);
    setLabel('');
    setShowAddDrawer(false);
    awardXp(100, `Added new habit: ${label}`);
  };

  const handleDeleteHabit = (id: string) => {
    const updated = { ...data };
    updated.habits = updated.habits.filter(h => h.id !== id);
    setData(updated);
  };

  const freqTabs: Array<{ id: 'daily' | 'weekly' | 'monthly'; key: string }> = [
    { id: 'daily',   key: 'habits.daily_tab' },
    { id: 'weekly',  key: 'habits.weekly_tab' },
    { id: 'monthly', key: 'habits.monthly_tab' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>{t('habits.page_title', lang)}</h1>
          <p style={{ color: 'var(--text-muted)' }}>{t('habits.page_sub', lang)}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddDrawer(true)}>
          <Plus size={16} /> {t('habits.deploy_habit_btn', lang)}
        </button>
      </div>

      {/* At-risk panel */}
      {atRiskHabits.length > 0 && (
        <div className="glass-card" style={{ borderLeft: '4px solid var(--danger)', marginBottom: '24px', background: 'rgba(239,68,68,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <AlertTriangle color="var(--danger)" size={18} />
            <h4 style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{t('habits.anomaly_title', lang)}</h4>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            {atRiskHabits.map(h => (
              <div key={h.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(239,68,68,0.2)', padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem' }}>
                ⚠️ <strong>{h.label}</strong>: {t('habits.at_risk_label', lang, { n: h.streak })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Frequency tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px', paddingBottom: '2px' }}>
        {freqTabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveFrequency(tab.id)}
            style={{ padding: '8px 16px', background: 'none', border: 'none', borderBottom: activeFrequency === tab.id ? '2px solid var(--secondary)' : 'none', color: activeFrequency === tab.id ? '#fff' : 'var(--text-muted)', fontWeight: activeFrequency === tab.id ? 'bold' : 'normal', cursor: 'pointer', fontSize: '0.95rem' }}>
            {t(tab.key, lang)}
          </button>
        ))}
      </div>

      {/* Add Habit drawer */}
      {showAddDrawer && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="glass-card" style={{ width: '450px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>{t('habits.add_drawer_title', lang)}</h3>
            <form onSubmit={handleAddHabit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('habits.habit_label', lang)}</label>
                <input type="text" className="form-input" placeholder={t('habits.habit_label_placeholder', lang)} value={label} onChange={e => setLabel(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('habits.category_label', lang)}</label>
                  <select value={category} onChange={e => setCategory(e.target.value as Habit['category'])} className="form-input">
                    <option value="health">{t('habits.cat_health', lang)}</option>
                    <option value="productivity">{t('habits.cat_productivity', lang)}</option>
                    <option value="finance">{t('habits.cat_finance', lang)}</option>
                    <option value="learning">{t('habits.cat_learning', lang)}</option>
                    <option value="wellness">{t('habits.cat_wellness', lang)}</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('habits.frequency_label', lang)}</label>
                  <select value={frequency} onChange={e => setFrequency(e.target.value as 'daily' | 'weekly' | 'monthly')} className="form-input">
                    <option value="daily">{t('habits.freq_daily', lang)}</option>
                    <option value="weekly">{t('habits.freq_weekly', lang)}</option>
                    <option value="monthly">{t('habits.freq_monthly', lang)}</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{t('habits.initialize_btn', lang)}</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddDrawer(false)}>{t('common.cancel', lang)}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Empty state — shown when the current frequency tab has no habits */}
      {filteredHabits.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', border: '1px dashed var(--border-color)', borderRadius: '16px', marginTop: '8px' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '16px' }}>🌱</span>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px', color: '#fff' }}>{t('habits.empty_title', lang)}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px', maxWidth: '360px', margin: '0 auto 24px' }}>{t('habits.empty_sub', lang)}</p>
          <button className="btn btn-primary" onClick={() => setShowAddDrawer(true)}>
            <Plus size={16} /> {t('habits.add_first_habit_btn', lang)}
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {filteredHabits.map(h => {
            const isCompletedToday = todayLog.habitsCompleted.includes(h.id);
            const completionRate = h.history.length > 0 ? Math.round((h.history.length / 30) * 100) : 0;
            return (
              <div key={h.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <span className={`pill pill-${h.category}`} style={{ fontSize: '0.65rem' }}>{h.category}</span>
                      <h3 style={{ fontSize: '1.15rem', marginTop: '6px', fontWeight: 'bold' }}>{h.label}</h3>
                    </div>
                    <button onClick={() => handleDeleteHabit(h.id)} style={{ background: 'none', border: 'none', color: 'var(--text-sub)', cursor: 'pointer' }} title="Delete habit">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', margin: '16px 0' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{t('habits.current_streak', lang)}</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Flame size={18} color="var(--warning)" fill="var(--warning)" /> {h.streak} {t('habits.days_unit', lang)}
                      </span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{t('habits.best_streak', lang)}</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Award size={18} color="var(--secondary)" /> {h.bestStreak} {t('habits.days_unit', lang)}
                      </span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>{t('habits.consistency_30d', lang)}</span>
                      <span style={{ fontSize: '1.5rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <TrendingUp size={18} color="var(--accent)" /> {completionRate}%
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                  <button onClick={() => handleToggleHabit(h.id)} className="btn"
                    style={{ flex: 1, background: isCompletedToday ? 'rgba(16,185,129,0.15)' : 'var(--grad-primary)', color: isCompletedToday ? 'var(--success)' : '#fff', border: isCompletedToday ? '1px solid rgba(16,185,129,0.3)' : 'none' }}>
                    {isCompletedToday ? t('habits.logged_today_btn', lang) : t('habits.log_complete_btn', lang)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default Habits;
