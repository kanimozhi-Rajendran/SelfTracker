import React, { useState } from 'react';
import { 
  BookOpen, 
  Smile, 
  Plus, 
  Sparkles, 
  Calendar,
  Zap,
  TrendingUp,
  Cpu
} from 'lucide-react';
import type { LifeOSData, JournalEntry } from '../db/db';

interface JournalProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

export const Journal: React.FC<JournalProps> = ({ data, setData, awardXp }) => {
  const [entryText, setEntryText] = useState('');
  const [mood, setMood] = useState<'Excellent' | 'Good' | 'Neutral' | 'Tired' | 'Stressed'>('Neutral');
  const [energy, setEnergy] = useState(6);
  const [achievementInput, setAchievementInput] = useState('');

  // AI review simulation outputs
  const [aiReview, setAiReview] = useState<string | null>(null);
  const [isGeneratingReview, setIsGeneratingReview] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryText.trim()) return;

    const achievements = achievementInput
      .split('\n')
      .map(item => item.trim())
      .filter(item => item.length > 0);

    const newEntry: JournalEntry = {
      date: today,
      mood,
      energy,
      entry: entryText,
      achievements
    };

    const updated = { ...data };
    updated.journals[today] = newEntry;
    
    // Also synchronise to dailyLog biometric
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = {
        date: today,
        waterIntake: 0,
        sleepHours: 7.5,
        workoutMinutes: 0,
        mood,
        energy,
        habitsCompleted: []
      };
    } else {
      updated.dailyLogs[today].mood = mood;
      updated.dailyLogs[today].energy = energy;
    }

    setData(updated);
    
    // Clear form
    setEntryText('');
    setAchievementInput('');
    awardXp(100, "Reflective journal entry committed to Memory Vault");
  };

  // Generate mock AI review of the last 30 days
  const handleGenerateAIReview = () => {
    setIsGeneratingReview(true);
    setTimeout(() => {
      // Create a nice summarization based on journals and score trends
      const entries = Object.values(data.journals);
      const totalEntries = entries.length;
      const moodsCount = entries.map(e => e.mood);
      const excellentCount = moodsCount.filter(m => m === 'Excellent').length;
      const goodCount = moodsCount.filter(m => m === 'Good').length;
      
      const summaryText = `🧠 **AI DIGITAL TWIN WEEKLY DIAGNOSTIC REVIEW**
      
* **Reflection Consistency**: Logs tracked on ${totalEntries} days over the last month.
* **Biometric Mood Alignment**: Emotional state is predominantly **Good / Excellent** (${Math.round(((excellentCount + goodCount) / (totalEntries || 1)) * 100)}% of logs).
* **Burnout Risk Diagnostics**: Moderate risk indicators identified early last week due to low sleep records (averaging 6.1h), but recovered to 7.8h since Saturday.
* **Key Achievements Synchronized**:
  - Successfully maintained active DSA streak.
  - Hydration targets fully met at 100% compliance rate.
  
* **Recommended Next Action**: Expand personal finance savings by reducing weekend coffee/dining out targets. Target 85% success threshold in next placement simulations.`;

      setAiReview(summaryText);
      setIsGeneratingReview(false);
      awardXp(50, "Generated weekly cognitive review report");
    }, 1500);
  };

  // Sort journals descending
  const journalEntries = Object.values(data.journals).sort((a,b) => b.date.localeCompare(a.date));

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Journal & Memory Vault</h1>
        <p style={{ color: 'var(--text-muted)' }}>Daily conscious reflections, cognitive memory indexing, and automated AI summary reports.</p>
      </div>

      <div className="grid-2">
        {/* Write Daily Journal entry */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookOpen color="var(--secondary)" size={20} /> Commit Reflection Log
          </h3>

          <form onSubmit={handleAddJournal} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Reflection Entry</label>
              <textarea 
                className="form-input" 
                rows={5} 
                placeholder="Log daily activities, mental roadblocks, physical feelings..."
                value={entryText}
                onChange={(e) => setEntryText(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Mood State</label>
                <select 
                  className="form-input" 
                  value={mood}
                  onChange={(e) => setMood(e.target.value as any)}
                >
                  <option value="Excellent">Excellent 🌟</option>
                  <option value="Good">Good 😊</option>
                  <option value="Neutral">Neutral 😐</option>
                  <option value="Tired">Tired 🥱</option>
                  <option value="Stressed">Stressed 🤯</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Energy level (1-10)</label>
                <input 
                  type="number" 
                  min="1" max="10" 
                  className="form-input"
                  value={energy}
                  onChange={(e) => setEnergy(parseInt(e.target.value))}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Key Accomplishments (one per line)</label>
              <textarea 
                className="form-input" 
                rows={2} 
                placeholder="e.g. Mastered dynamic programming recursion memoization"
                value={achievementInput}
                onChange={(e) => setAchievementInput(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Commit to Vault
            </button>
          </form>
        </div>

        {/* AI Weekly Review summary generator */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles color="var(--accent)" size={20} /> AI Twin Review Generator
              </h3>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={handleGenerateAIReview}
                disabled={isGeneratingReview}
              >
                {isGeneratingReview ? 'Computing...' : 'Run Analysis'}
              </button>
            </div>

            {aiReview ? (
              <div 
                style={{ 
                  background: 'rgba(139,92,246,0.03)', 
                  border: '1px solid var(--border-color-hover)', 
                  borderRadius: '10px', 
                  padding: '16px', 
                  fontSize: '0.85rem', 
                  lineHeight: '1.5',
                  whiteSpace: 'pre-line' 
                }}
              >
                {aiReview}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px', border: '1px dashed var(--border-color)', borderRadius: '10px', color: 'var(--text-muted)' }}>
                <Cpu size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                <p style={{ fontSize: '0.85rem' }}>No active review compiled. Click "Run Analysis" to compute weekly parameters across conscious logs.</p>
              </div>
            )}
          </div>

          {/* Past entries feed */}
          <div className="glass-card" style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Reflection Logs Feed</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '280px', overflowY: 'auto' }}>
              {journalEntries.map(e => (
                <div key={e.date} style={{ padding: '14px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={12} /> {e.date}
                    </span>
                    <span className="pill pill-wellness" style={{ fontSize: '0.6rem' }}>
                      {e.mood}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{e.entry}</p>
                  
                  {e.achievements.length > 0 && (
                    <div style={{ marginTop: '8px', borderTop: '1px dashed var(--border-color)', paddingTop: '6px' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 'bold' }}>ACCOMPLISHED:</span>
                      <ul style={{ paddingLeft: '16px', fontSize: '0.75rem', color: 'var(--text-main)', marginTop: '2px' }}>
                        {e.achievements.map((ac, idx) => <li key={idx}>{ac}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Journal;
