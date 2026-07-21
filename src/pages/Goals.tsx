import React, { useState } from 'react';
import { 
  Target, 
  Calendar, 
  TrendingUp, 
  CheckSquare, 
  Square, 
  Cpu, 
  Plus, 
  Sparkles,
  Award
} from 'lucide-react';
import type { LifeOSData, Goal } from '../db/db';

interface GoalsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

export const Goals: React.FC<GoalsProps> = ({ data, setData, awardXp }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);

  // New Goal State
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState<Goal['category']>('career');
  const [targetDate, setTargetDate] = useState('');
  const [milestonesInput, setMilestonesInput] = useState('');

  const filteredGoals = selectedCategory === 'all' 
    ? data.goals 
    : data.goals.filter(g => g.category === selectedCategory);

  // Toggle a milestone completion state
  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    const updated = { ...data };
    const goal = updated.goals.find(g => g.id === goalId);
    if (!goal) return;

    const milestone = goal.milestones.find(m => m.id === milestoneId);
    if (!milestone) return;

    milestone.completed = !milestone.completed;
    
    // Re-calculate progress percentage
    const completedCount = goal.milestones.filter(m => m.completed).length;
    goal.progress = Math.round((completedCount / goal.milestones.length) * 100);
    
    // Re-calculate Success Probability dynamically
    // Completing milestones increases success probability
    const completionRatio = completedCount / goal.milestones.length;
    goal.successProbability = 50 + Math.round(completionRatio * 45); // Range 50% - 95%

    if (milestone.completed) {
      awardXp(80, `Goal Milestone Met: ${milestone.label}`);
    }

    setData(updated);
  };

  // Add new Goal
  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    // Parse milestones
    const msArray = milestonesInput.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map((line, idx) => ({
        id: `m_${Date.now()}_${idx}`,
        label: line,
        completed: false
      }));

    if (msArray.length === 0) {
      // Add default milestone
      msArray.push({
        id: `m_${Date.now()}_0`,
        label: 'Initial configuration & research',
        completed: false
      });
    }

    const newGoal: Goal = {
      id: `g_${Date.now()}`,
      label,
      category,
      progress: 0,
      targetDate: targetDate || new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      successProbability: 55,
      nextSteps: msArray.slice(0, 2).map(m => `Initiate action item: ${m.label}`),
      milestones: msArray
    };

    const updated = { ...data };
    updated.goals.push(newGoal);
    setData(updated);

    // Reset Form
    setLabel('');
    setMilestonesInput('');
    setTargetDate('');
    setShowAddGoalModal(false);
    awardXp(150, `Configured Goal: ${label}`);
  };

  // Trigger Mock AI optimization advice
  const handleOptimizeAI = (goalId: string) => {
    const updated = { ...data };
    const goal = updated.goals.find(g => g.id === goalId);
    if (!goal) return;

    // Simulate AI computing parameters
    goal.successProbability = Math.min(99, goal.successProbability + 5);
    goal.nextSteps = [
      `AI Recommended: Run a 30m simulated workshop.`,
      `AI Recommended: Review critical dependencies with digital twin.`,
      ...goal.nextSteps.slice(0, 1)
    ];

    setData(updated);
    awardXp(30, "AI Goal Optimization Vector computed");
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Goal Command Center</h1>
          <p style={{ color: 'var(--text-muted)' }}>Objective definition, milestones checklist feeds, and AI-predicted success probability forecasts.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddGoalModal(true)}>
          <Plus size={16} /> Establish Goal
        </button>
      </div>

      {/* Categories Filter bar */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px', paddingBottom: '2px' }}>
        {['all', 'personal', 'career', 'learning', 'finance', 'fitness'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              padding: '8px 16px',
              background: 'none',
              border: 'none',
              borderBottom: selectedCategory === cat ? '2px solid var(--secondary)' : 'none',
              color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
              fontWeight: selectedCategory === cat ? 'bold' : 'normal',
              cursor: 'pointer',
              textTransform: 'capitalize',
              fontSize: '0.95rem'
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Add Goal Modal */}
      {showAddGoalModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="glass-card" style={{ width: '500px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Establish Strategic Goal</h3>
            <form onSubmit={handleCreateGoal} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Goal Statement</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Master High-Performance Computing" 
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Category</label>
                  <select 
                    className="form-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Goal['category'])}
                  >
                    <option value="personal">Personal</option>
                    <option value="career">Career</option>
                    <option value="learning">Learning</option>
                    <option value="finance">Finance</option>
                    <option value="fitness">Fitness</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Target Date</label>
                  <input 
                    type="date" 
                    className="form-input"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Milestones (one per line)
                </label>
                <textarea 
                  className="form-input" 
                  rows={4} 
                  placeholder="e.g.&#10;Read research paper&#10;Write baseline script&#10;Optimize performance metrics"
                  value={milestonesInput}
                  onChange={(e) => setMilestonesInput(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Deploy Goal</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddGoalModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {filteredGoals.map((g) => (
          <div key={g.id} className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
              <div>
                <span className={`pill pill-${g.category === 'fitness' ? 'health' : g.category === 'career' ? 'productivity' : g.category}`} style={{ fontSize: '0.65rem' }}>
                  {g.category}
                </span>
                <h3 style={{ fontSize: '1.35rem', marginTop: '6px', fontWeight: 'bold' }}>{g.label}</h3>
                <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> Target Date: {g.targetDate}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <TrendingUp size={14} /> Success Probability: <strong style={{ color: g.successProbability > 80 ? 'var(--success)' : 'var(--warning)' }}>{g.successProbability}%</strong>
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-secondary" onClick={() => handleOptimizeAI(g.id)} style={{ padding: '8px 12px' }}>
                  <Cpu size={14} /> Optimize Target
                </button>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '32px' }}>
              {/* Left Column: Milestones Checklist */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '12px' }}>Milestone Checklist</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {g.milestones.map(m => (
                    <div 
                      key={m.id} 
                      onClick={() => handleToggleMilestone(g.id, m.id)}
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '10px', 
                        padding: '10px 14px', 
                        borderRadius: '8px', 
                        background: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--border-color)',
                        cursor: 'pointer',
                        transition: 'var(--transition)'
                      }}
                    >
                      {m.completed ? (
                        <CheckSquare size={16} color="var(--secondary)" />
                      ) : (
                        <Square size={16} color="var(--text-sub)" />
                      )}
                      <span style={{ fontSize: '0.88rem', textDecoration: m.completed ? 'line-through' : 'none', color: m.completed ? 'var(--text-muted)' : '#fff' }}>
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: AI Next Steps & Progress */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} color="var(--accent)" /> AI Suggested Actions
                  </h4>
                  <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-main)' }}>
                    {g.nextSteps.map((step, idx) => (
                      <li key={idx} style={{ lineHeight: '1.4' }}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ marginTop: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    <span>Completion Progress</span>
                    <span style={{ fontWeight: 'bold', color: '#fff' }}>{g.progress}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${g.progress}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '4px' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Goals;
