import React, { useState, useEffect } from 'react';
import { Compass, CalendarRange, TrendingUp, Cpu, Award, Wallet, Sparkles, RefreshCw } from 'lucide-react';
import { dbService } from '../db/dbService';
import { aiService } from '../services/aiService';
import type { SimulatorProjections } from '../services/aiService';

export const FutureSimulator: React.FC = () => {
  const [horizon, setHorizon] = useState<'1' | '5' | '10'>('5');
  const [studyHours, setStudyHours] = useState(3); // daily hours
  const [dailySavings, setDailySavings] = useState(500); // daily rupees
  const [workoutFreq, setWorkoutFreq] = useState(4); // times per week

  const [loading, setLoading] = useState(false);
  const [projections, setProjections] = useState<SimulatorProjections | null>(null);

  const account = dbService.getCurrentUserAccount();
  const userData = account?.data;

  const hYears = parseInt(horizon);

  // Sync simulation outputs on parameter changes
  useEffect(() => {
    handleRunSimulation();
  }, [horizon, studyHours, dailySavings, workoutFreq, userData]);

  const handleRunSimulation = async () => {
    setLoading(true);
    try {
      const apiKey = dbService.getActiveAiConfig().key;
      
      // We pass the parameters along with user data to compute projections
      const params = {
        horizon: hYears,
        studyHours,
        dailySavings,
        workoutFreq
      };

      const results = await aiService.getProjections(
        { ...userData, params },
        hYears,
        apiKey
      );

      setProjections(results);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Math-based backups/coordinates for plotting savings compounding
  const initialSavings = 25000;
  const annualSavings = dailySavings * 365;
  const interestRate = 0.08;
  
  const generateChartPoints = () => {
    const points = [];
    let currentWealth = initialSavings;
    for (let y = 0; y <= hYears; y++) {
      if (y > 0) {
        currentWealth = (currentWealth + annualSavings) * (1 + interestRate);
      }
      points.push({ year: y, value: currentWealth });
    }
    return points;
  };

  const chartPoints = generateChartPoints();
  const maxWealthVal = Math.max(...chartPoints.map(p => p.value), 10000);

  const chartWidth = 460;
  const chartHeight = 160;
  const padding = 20;

  const pointsSvgStr = chartPoints.map((p, idx) => {
    const x = padding + (idx / hYears) * (chartWidth - padding * 2);
    const y = chartHeight - padding - (p.value / maxWealthVal) * (chartHeight - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Future Trajectory Simulator</h1>
        <p style={{ color: 'var(--text-muted)' }}>Simulate 1, 5, and 10-year timelines based on daily routines, workout schedules, and savings rates.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '24px', marginBottom: '32px' }}>
        {/* Left Column: Configuration */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu color="var(--secondary)" size={20} /> Parameter Configuration
          </h3>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              Simulation Horizon
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {['1', '5', '10'].map(h => (
                <button
                  key={h}
                  onClick={() => setHorizon(h as any)}
                  className="glass-card"
                  style={{
                    padding: '8px',
                    textAlign: 'center',
                    background: horizon === h ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.02)',
                    borderColor: horizon === h ? 'var(--secondary)' : 'var(--border-color)',
                    color: horizon === h ? '#fff' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    borderRadius: '8px'
                  }}
                >
                  {h} Year{h !== '1' ? 's' : ''}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <span>Daily Study Time</span>
              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{studyHours} hours</span>
            </div>
            <input 
              type="range" min="0" max="8" step="0.5" 
              value={studyHours} 
              onChange={(e) => setStudyHours(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <span>Daily Savings Target</span>
              <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{dailySavings}</span>
            </div>
            <input 
              type="range" min="100" max="5000" step="100" 
              value={dailySavings} 
              onChange={(e) => setDailySavings(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--success)' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              <span>Weekly Workouts</span>
              <span style={{ color: 'var(--secondary)', fontWeight: 'bold' }}>{workoutFreq} workouts</span>
            </div>
            <input 
              type="range" min="0" max="7" step="1" 
              value={workoutFreq} 
              onChange={(e) => setWorkoutFreq(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--secondary)' }}
            />
          </div>
        </div>

        {/* Right Column: Outcomes */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          {loading ? (
            <div style={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '320px' }}>
              <RefreshCw className="animate-spin" size={32} color="var(--secondary)" style={{ marginBottom: '12px' }} />
              <span>Simulating trajectories...</span>
            </div>
          ) : projections ? (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Projected Outcomes Matrix ({horizon} Year Projection)</h3>
              
              <div className="grid-3" style={{ marginBottom: '24px' }}>
                {/* Skill Growth */}
                <div style={{ padding: '14px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    <span>SKILL INDEX</span>
                    <Award size={14} color="var(--accent)" />
                  </div>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--accent)' }}>
                    Level {Object.values(projections.skillsGrowth)[0]?.toFixed(1) || '8.5'}
                  </strong>
                  <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-sub)', marginTop: '4px' }}>
                    Average node level
                  </span>
                </div>

                {/* Health Score */}
                <div style={{ padding: '14px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    <span>HEALTH SCORE</span>
                    <Compass size={14} color="var(--secondary)" />
                  </div>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--secondary)' }}>
                    {projections.healthScore}/100
                  </strong>
                  <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-sub)', marginTop: '4px' }}>
                    Predicted wellness
                  </span>
                </div>

                {/* Goal completion */}
                <div style={{ padding: '14px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    <span>GOAL PROBABILITY</span>
                    <Sparkles size={14} color="var(--success)" />
                  </div>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--success)' }}>
                    {projections.completionProbability}%
                  </strong>
                  <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-sub)', marginTop: '4px' }}>
                    SDE placement odds
                  </span>
                </div>
              </div>

              {/* Chart container */}
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '16px', marginBottom: '16px', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <span>Projected Savings Compounding</span>
                  <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{projections.savingsValue.toLocaleString()}</span>
                </div>

                <svg width="100%" height={chartHeight} style={{ overflow: 'visible' }}>
                  <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={pointsSvgStr} />
                  {chartPoints.map((p, idx) => {
                    const x = padding + (idx / hYears) * (chartWidth - padding * 2);
                    const y = chartHeight - padding - (p.value / maxWealthVal) * (chartHeight - padding * 2);
                    return (
                      <g key={idx}>
                        <circle cx={x} cy={y} r="4" fill="var(--success)" stroke="#fff" strokeWidth="1" />
                        <text x={x} y={y - 8} fill="var(--text-muted)" fontSize="9" textAnchor="middle">
                          Y{p.year}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div style={{ padding: '16px', background: 'rgba(139,92,246,0.04)', border: '1px solid var(--border-color-hover)', borderRadius: '12px', fontSize: '0.85rem', lineHeight: '1.5' }}>
                <strong>AI Digital Twin Forecast:</strong>
                <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
                  {projections.report}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <span>Please configure simulation parameters.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default FutureSimulator;
