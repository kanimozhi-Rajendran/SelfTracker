import React from 'react';
import { 
  Percent, 
  ArrowUpRight, 
  AlertCircle, 
  ShieldCheck, 
  Activity, 
  Briefcase, 
  Wallet, 
  GraduationCap, 
  Users2, 
  HeartHandshake 
} from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { calculateLifeScore } from '../db/db';

interface LifeScoreProps {
  data: LifeOSData;
}

export const LifeScore: React.FC<LifeScoreProps> = ({ data }) => {
  const scores = calculateLifeScore(data);

  // Radar Chart dimensions
  const size = 320;
  const center = size / 2;
  const radius = size * 0.4;
  const categories = [
    { label: 'Health', val: scores.health, icon: Activity, color: 'var(--accent)' },
    { label: 'Productivity', val: scores.productivity, icon: Briefcase, color: 'var(--primary)' },
    { label: 'Finance', val: scores.finance, icon: Wallet, color: 'var(--success)' },
    { label: 'Learning', val: scores.learning, icon: GraduationCap, color: 'var(--secondary)' },
    { label: 'Relationships', val: scores.relationships, icon: Users2, color: '#f43f5e' },
    { label: 'Wellness', val: scores.wellness, icon: HeartHandshake, color: '#f59e0b' }
  ];

  // Helper to calculate coordinates for categories
  const getCoordinates = (index: number, value: number) => {
    const angle = (index * 2 * Math.PI) / 6 - Math.PI / 2; // Subtract PI/2 to align first element to top vertical
    const factor = value / 100;
    const x = center + radius * factor * Math.cos(angle);
    const y = center + radius * factor * Math.sin(angle);
    return { x, y };
  };

  // Generate grid backgrounds
  const gridCircles = [0.25, 0.5, 0.75, 1.0].map((factor, idx) => {
    const pts = categories.map((_, i) => {
      const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
      const x = center + radius * factor * Math.cos(angle);
      const y = center + radius * factor * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
    return <polygon key={idx} points={pts} fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="1" />;
  });

  // Calculate actual user points polygon
  const userPoints = categories.map((c, i) => {
    const coords = getCoordinates(i, c.val);
    return `${coords.x},${coords.y}`;
  }).join(' ');

  // Labels coordinates
  const labelOffsets = [
    { x: 0, y: -18 }, // Top
    { x: 16, y: 10 },
    { x: 16, y: 10 },
    { x: 0, y: 20 },  // Bottom
    { x: -16, y: 10 },
    { x: -16, y: 10 }
  ];

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Life Score Engine</h1>
        <p style={{ color: 'var(--text-muted)' }}>Multi-dimensional wellness metric calculations using biometric feeds, goal logs, and habit vectors.</p>
      </div>

      <div className="grid-2" style={{ marginBottom: '32px' }}>
        {/* SVG Radar Visualization */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.2rem', alignSelf: 'flex-start', marginBottom: '16px' }}>Category Weight Distribution</h3>
          
          <div style={{ position: 'relative', width: `${size}px`, height: `${size}px` }}>
            <svg width={size} height={size}>
              {/* Grid Lines */}
              {gridCircles}
              
              {/* Spoke Lines */}
              {categories.map((_, i) => {
                const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
                const targetX = center + radius * Math.cos(angle);
                const targetY = center + radius * Math.sin(angle);
                return (
                  <line 
                    key={i} 
                    x1={center} 
                    y1={center} 
                    x2={targetX} 
                    y2={targetY} 
                    stroke="rgba(255, 255, 255, 0.08)" 
                    strokeDasharray="4 4" 
                  />
                );
              })}

              {/* User Score Polygon Area */}
              <polygon 
                points={userPoints} 
                fill="rgba(139, 92, 246, 0.18)" 
                stroke="var(--secondary)" 
                strokeWidth="2.5" 
              />

              {/* Coordinate Dots */}
              {categories.map((c, i) => {
                const coords = getCoordinates(i, c.val);
                return (
                  <circle 
                    key={i} 
                    cx={coords.x} 
                    cy={coords.y} 
                    r="5" 
                    fill={c.color} 
                    stroke="#fff" 
                    strokeWidth="1.5" 
                  />
                );
              })}
            </svg>

            {/* Absolute Placed HTML Labels for precision layout */}
            {categories.map((c, i) => {
              const angle = (i * 2 * Math.PI) / 6 - Math.PI / 2;
              const xFactor = Math.cos(angle);
              const yFactor = Math.sin(angle);
              // place labels on outer ring bounds
              const lx = center + (radius + 24) * xFactor;
              const ly = center + (radius + 18) * yFactor;

              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: `${lx}px`,
                    top: `${ly}px`,
                    transform: 'translate(-50%, -50%)',
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    color: 'var(--text-muted)',
                    background: 'rgba(10,11,16,0.85)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    border: '1px solid var(--border-color)',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {c.label} ({c.val}%)
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Category Parameters</h3>
          {categories.map((c) => {
            const Icon = c.icon;
            return (
              <div 
                key={c.label} 
                className="glass-card" 
                style={{ 
                  padding: '14px 18px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.01)',
                  borderColor: 'rgba(255,255,255,0.03)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,0.04)', color: c.color }}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.95rem', fontWeight: 'bold', display: 'block' }}>{c.label}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {c.label === 'Health' && 'Water, sleep cycles, and daily workout triggers.'}
                      {c.label === 'Productivity' && 'Habit streaks and milestone logs.'}
                      {c.label === 'Finance' && 'Savings allocation optimization index.'}
                      {c.label === 'Learning' && 'Skill expansion levels and practice time.'}
                      {c.label === 'Relationships' && 'Social connectivity index and milestones.'}
                      {c.label === 'Wellness' && 'Mood balance and physical energy index.'}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: '800' }}>{c.val}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/100</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck color="var(--accent)" size={20} />
          Life Score Recommendation Report
        </h3>
        <div className="grid-2">
          <div style={{ display: 'flex', gap: '12px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <AlertCircle color="var(--warning)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '4px' }}>Optimize Sleep Regularity</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Your sleep variance is currently 1.8 hours. Aligning sleep cycles to a consistent 11:30 PM bed timing will lift your Health category from 75 to 84 points.</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <ArrowUpRight color="var(--success)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '4px' }}>High Learning Growth Velocity</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Your skill leveling velocity is 2x standard profiles. Expanding active engineering practice blocks will further solidy SDE placement projections.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default LifeScore;
