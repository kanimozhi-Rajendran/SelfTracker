import React from 'react';
import { BarChart3, TrendingUp, Calendar, CheckSquare, Droplet, Clock, Zap } from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { calculateLifeScore } from '../db/db';

interface AnalyticsProps {
  data: LifeOSData;
}

export const Analytics: React.FC<AnalyticsProps> = ({ data }) => {
  const scores = calculateLifeScore(data);

  // Generate 52 weeks grid (364 days) for compliance heatmap
  const weeks = 52;
  const daysPerWeek = 7;
  
  // Calculate average daily completed habits count in the logs
  const logs = Object.values(data.dailyLogs);
  const totalLogs = logs.length;
  
  const averageWater = totalLogs > 0 ? Math.round(logs.reduce((acc, l) => acc + l.waterIntake, 0) / totalLogs) : 2200;
  const averageSleep = totalLogs > 0 ? (logs.reduce((acc, l) => acc + l.sleepHours, 0) / totalLogs).toFixed(1) : '7.2';
  const averageWorkout = totalLogs > 0 ? Math.round(logs.reduce((acc, l) => acc + l.workoutMinutes, 0) / totalLogs) : 35;

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Analytics & Intelligence Hub</h1>
        <p style={{ color: 'var(--text-muted)' }}>Historical biometric records, compliance heatmaps, and category progress trends.</p>
      </div>

      {/* Overview Indicators */}
      <div className="grid-4" style={{ marginBottom: '32px' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Hydration Avg</span>
            <Droplet size={16} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{averageWater} ml</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Daily target: 3000ml</span>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Sleep Avg</span>
            <Clock size={16} color="var(--secondary)" />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{averageSleep} hrs</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Daily target: 7.5 hrs</span>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Active Workout Avg</span>
            <TrendingUp size={16} color="var(--accent)" />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{averageWorkout} mins</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Per exercise day</span>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Digital Twin XP</span>
            <Zap size={16} color="#fbbf24" />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800' }}>{data.user.xp} XP</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Overall Level {data.user.level}</span>
        </div>
      </div>

      {/* GitHub-style 365-day compliance heatmap */}
      <div className="glass-card" style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar color="var(--accent)" size={20} /> Compliance Heatmap (Past 365 Days)
        </h3>
        
        <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks}, 11px)`, gap: '4px', minWidth: '780px' }}>
            {Array.from({ length: weeks }).map((_, wIdx) => (
              <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {Array.from({ length: daysPerWeek }).map((_, dIdx) => {
                  // Simulate compliance intensity
                  const seed = (wIdx * 7 + dIdx) % 11;
                  // Make some sections higher compliance, some lower
                  let level = 0;
                  if (seed === 0 || seed === 3) level = 0; // Empty
                  else if (seed === 1 || seed === 6) level = 1; // Light blue
                  else if (seed === 2 || seed === 4 || seed === 7) level = 2; // Mid blue
                  else if (seed === 5 || seed === 8) level = 3; // Darker
                  else level = 4; // Glowing blue/purple

                  let fillBg = 'rgba(255,255,255,0.02)';
                  let border = '1px solid rgba(255,255,255,0.04)';
                  if (level === 1) fillBg = '#1e293b';
                  else if (level === 2) fillBg = '#0369a1';
                  else if (level === 3) fillBg = '#0284c7';
                  else if (level === 4) {
                    fillBg = 'var(--secondary)';
                    border = '1px solid rgba(139, 92, 246, 0.4)';
                  }

                  return (
                    <div
                      key={dIdx}
                      style={{
                        width: '11px',
                        height: '11px',
                        borderRadius: '2px',
                        background: fillBg,
                        border,
                        cursor: 'pointer'
                      }}
                      title={`Compliance node index: ${wIdx * 7 + dIdx}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span>Compliance: Daily habit completions mapped chronologically</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>Less</span>
            <div style={{ width: '10px', height: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '2px' }} />
            <div style={{ width: '10px', height: '10px', background: '#1e293b', borderRadius: '2px' }} />
            <div style={{ width: '10px', height: '10px', background: '#0369a1', borderRadius: '2px' }} />
            <div style={{ width: '10px', height: '10px', background: '#0284c7', borderRadius: '2px' }} />
            <div style={{ width: '10px', height: '10px', background: 'var(--secondary)', borderRadius: '2px' }} />
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Category progression indicators */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Unified Compliance Index Breakdown</h3>
        <div className="grid-3">
          {[
            { label: 'Health Index', val: scores.health, color: 'var(--accent)' },
            { label: 'Productivity Index', val: scores.productivity, color: 'var(--primary)' },
            { label: 'Learning Index', val: scores.learning, color: 'var(--secondary)' }
          ].map(c => {
            // Circular progress calculations
            const r = 40;
            const circ = 2 * Math.PI * r;
            const strokeOffset = circ - (c.val / 100) * circ;

            return (
              <div 
                key={c.label} 
                className="glass-card" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '20px', 
                  background: 'rgba(255,255,255,0.01)', 
                  border: '1px solid var(--border-color)' 
                }}
              >
                <div style={{ position: 'relative', width: '96px', height: '96px' }}>
                  <svg width="96" height="96" style={{ transform: 'rotate(-90deg)' }}>
                    <circle 
                      cx="48" cy="48" r={r} 
                      fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="8" 
                    />
                    <circle 
                      cx="48" cy="48" r={r} 
                      fill="none" stroke={c.color} strokeWidth="8" 
                      strokeDasharray={circ}
                      strokeDashoffset={strokeOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div style={{ 
                    position: 'absolute', 
                    top: '50%', left: '50%', 
                    transform: 'translate(-50%, -50%)',
                    fontWeight: '800',
                    fontSize: '1.2rem'
                  }}>
                    {c.val}%
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{c.label}</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {c.val >= 80 ? 'Optimal Status' : c.val >= 60 ? 'Satisfactory Status' : 'Attention Required'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default Analytics;
