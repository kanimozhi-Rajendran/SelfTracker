import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Send, 
  Cpu, 
  AlertTriangle, 
  ShieldAlert, 
  TrendingUp, 
  Sparkles,
  Zap,
  Activity,
  RefreshCw
} from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { dbService } from '../db/dbService';
import { aiService } from '../services/aiService';

interface AICoachProps {
  data: LifeOSData;
  awardXp: (xp: number, message: string) => void;
}

export const AICoach: React.FC<AICoachProps> = ({ data, awardXp }) => {
  const account = dbService.getCurrentUserAccount();
  const userName = account?.name || data.user.name;

  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'coach'; text: string }>>([
    { sender: 'coach', text: `Systems online. Welcome back, ${userName}. I've compiled your physical energy indices, study milestones, and compliance histories. How can I optimize your trajectories today?` }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Diagnostics panel variables
  const [burnoutRisk, setBurnoutRisk] = useState<number>(3.5);
  const [burnoutReason, setBurnoutReason] = useState<string>('Biometric rest indices indicate normal recovery patterns.');
  const [opportunities, setOpportunities] = useState<string[]>([
    "Impose screen-off constraint 30m prior to targeted sleep schedules",
    "Pre-hydrate with 1L water immediately in morning study blocks"
  ]);

  // Pre-configured questions
  const quickTriggers = [
    "Run burnout diagnostic simulation",
    "Identify current productivity bottleneck",
    "Forecast career milestones path",
    "Optimize finance savings parameters"
  ];

  // Fetch coach overview parameters on load
  useEffect(() => {
    const fetchCoachReport = async () => {
      const aiConfig = dbService.getActiveAiConfig();
      try {
        const report = await aiService.getLifeCoachBrief(data, aiConfig.key);
        setBurnoutRisk(report.burnoutRisk);
        setBurnoutReason(report.burnoutReason);
        setOpportunities(report.opportunities);
      } catch (e) {
        console.error(e);
      }
    };
    fetchCoachReport();
  }, [data]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const updatedMsgs = [...messages, { sender: 'user' as const, text }];
    setMessages(updatedMsgs);
    setInputText('');
    setIsTyping(true);
    awardXp(15, "AI Coach query dispatched");

    // Simulate AI thinking and response
    try {
      const aiConfig = dbService.getActiveAiConfig();
      let coachText = '';
      
      if (aiConfig.key) {
        const systemPrompt = `You are a clinical, analytical LifeOS digital twin life coach. Review their request based on their profiles: ${JSON.stringify(account?.onboarding)} and active trackers. Provide a concise, action-focused 2-paragraph response containing markup formatting.`;
        coachText = await aiService.callAi(systemPrompt, text, aiConfig);
      } else {
        // High fidelity local mock diagnostics
        await new Promise(resolve => setTimeout(resolve, 1000));
        const lower = text.toLowerCase();
        if (lower.includes('burnout')) {
          coachText = `⚠️ **BURNOUT DIAGNOSTIC COMPLETED**:\n\n* **Status**: Moderate Hazard level (${burnoutRisk}/10).\n* **Core Cause**: Extended study blocks logs coupled with slight drops in sleep duration parameters.\n* **Countermeasure**: Impose absolute screens-off constraint at ${account?.onboarding?.health.sleepSchedule.split(' - ')[0] || '11:00 PM'} daily. Maintain a 3-day active recovery block.`;
        } else if (lower.includes('bottleneck')) {
          coachText = `⚡ **PRODUCTIVITY BOTTLENECK DIAGNOSTIC**:\n\n* **Identified Limit**: Hydration & sleep consistency. Your energy index spikes by 35% on days when water intake meets the 3L target.\n* **Correction Vector**: Complete high-priority study blocks early in the morning before fatigue caps cognitive reserves.`;
        } else if (lower.includes('career') || lower.includes('placement') || lower.includes('goals')) {
          coachText = `🏆 **CAREER MILESTONE PATH FORECAST**:\n\n* **Goal success probability**: Estimated at **88%** accuracy based on skill completion rates.\n* **AI Directive**: Maintain study logs streaks for target topics: "${account?.onboarding?.learning.targetSkills.join(', ') || 'selected topics'}".`;
        } else if (lower.includes('finance') || lower.includes('savings')) {
          coachText = `💎 **FINANCIAL PARAMETER OPTIMIZATION**:\n\n* **Target status**: Monthly savings target of ₹${account?.onboarding?.finance.savingsTarget.toLocaleString() || '15,000'} is active.\n* **Forecast**: Current compounding projections indicate target date completion within schedule limits.`;
        } else {
          coachText = `Hello ${userName}. I've synthesized your inputs. Based on your target goals ("${account?.onboarding?.goals.career || 'your career goal'}"), I recommend focusing on consistent study streaks and scheduling regular recovery workouts. Let me know if you need to run specific diagnostics.`;
        }
      }

      setMessages(prev => [...prev, { sender: 'coach' as const, text: coachText }]);
      awardXp(30, "AI Coach advice vector synthesized");
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>AI Digital Life Coach</h1>
        <p style={{ color: 'var(--text-muted)' }}>Real-time biological data synthesis, cognitive diagnostics, and burnout hazard simulations.</p>
      </div>

      <div className="grid-2">
        {/* Left Column: Diagnostics Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Burnout Risk Gauge */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle color="var(--warning)" size={20} /> Burnout Risk Diagnostic
            </h3>

            {/* Custom SVG Burnout Gauge */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px 0' }}>
              <div style={{ position: 'relative', width: '220px', height: '110px', overflow: 'hidden' }}>
                <svg width="220" height="110" style={{ transform: 'rotate(180deg)' }}>
                  <path 
                    d="M 20,110 A 90,90 0 0,1 200,110" 
                    fill="none" 
                    stroke="rgba(255,255,255,0.05)" 
                    strokeWidth="16" 
                    strokeLinecap="round" 
                  />
                  {/* Gauge Active track (calculated dynamically) */}
                  <path 
                    d="M 20,110 A 90,90 0 0,1 200,110" 
                    fill="none" 
                    stroke="url(#burnout-grad)" 
                    strokeWidth="16" 
                    strokeLinecap="round"
                    strokeDasharray="283"
                    strokeDashoffset={283 - (283 * (burnoutRisk / 10))}
                    style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
                  />
                  <defs>
                    <linearGradient id="burnout-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--accent)" />
                      <stop offset="60%" stopColor="var(--warning)" />
                      <stop offset="100%" stopColor="var(--danger)" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Center Score readout */}
                <div style={{ 
                  position: 'absolute', 
                  bottom: '0', 
                  left: '50%', 
                  transform: 'translateX(-50%)',
                  textAlign: 'center'
                }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: '800', color: '#fff', lineHeight: 1 }}>
                    {burnoutRisk}
                  </span>
                  <span style={{ fontSize: '1rem', color: 'var(--text-muted)', display: 'block', fontWeight: 'bold' }}>
                    /10 RISK
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '8px', padding: '0 20px' }}>
                <span>Optimal (0)</span>
                <span>Burnout (10)</span>
              </div>
            </div>

            <div style={{ padding: '14px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>DIAGNOSTIC REPORT</span>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
                {burnoutReason}
              </p>
            </div>
          </div>

          {/* Growth Opportunities */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles color="var(--accent)" size={20} /> AI Twin Strategic Targets
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {opportunities.map((opp, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '10px', padding: '12px', background: 'rgba(20,184,166,0.04)', border: '1px solid rgba(20,184,166,0.15)', borderRadius: '10px' }}>
                  <Zap color="var(--accent)" size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span style={{ fontSize: '0.85rem', color: '#fff', lineHeight: '1.4' }}>{opp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Console */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '520px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Cpu color="var(--secondary)" size={20} />
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>Digital Twin S-202</h4>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-time telemetry sync: Online</span>
              </div>
            </div>
            {dbService.getActiveAiConfig().key ? (
              <span className="pill" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--success)', fontSize: '0.7rem' }}>
                Real AI ({dbService.getActiveAiConfig().provider === 'gemini' ? 'Gemini' : 'OpenAI'})
              </span>
            ) : (
              <span className="pill" style={{ background: 'rgba(59,130,246,0.12)', color: 'var(--primary)', fontSize: '0.7rem' }}>
                Local Engine Mode
              </span>
            )}
          </div>

          {/* Chat feed */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '16px', paddingRight: '4px' }}>
            {messages.map((m, i) => (
              <div 
                key={i} 
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  lineHeight: '1.45',
                  background: m.sender === 'user' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid',
                  borderColor: m.sender === 'user' ? 'rgba(59,130,246,0.3)' : 'var(--border-color)',
                  color: '#fff'
                }}
              >
                {/* Simple Markdown parsing simulation for bullets and bold text */}
                <div style={{ whiteSpace: 'pre-wrap' }}>
                  {m.text.split('\n').map((line, lIdx) => {
                    let formatted = line;
                    // Simple replacement for bold
                    const boldRegex = /\*\*(.*?)\*\*/g;
                    const parts = [];
                    let lastIndex = 0;
                    let match;
                    while ((match = boldRegex.exec(line)) !== null) {
                      parts.push(line.substring(lastIndex, match.index));
                      parts.push(<strong key={match.index}>{match[1]}</strong>);
                      lastIndex = boldRegex.lastIndex;
                    }
                    parts.push(line.substring(lastIndex));
                    
                    return (
                      <p key={lIdx} style={{ marginBottom: line ? '8px' : '0' }}>
                        {parts.length > 1 ? parts : line}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))}
            {isTyping && (
              <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '12px 16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RefreshCw size={14} className="animate-spin" color="var(--text-sub)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Twin optimization routines computing...</span>
              </div>
            )}
          </div>

          {/* Chat input */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Query diagnostic indices or parameters..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSendMessage(inputText); }}
              style={{
                flex: 1,
                padding: '12px 16px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
            <button 
              onClick={() => handleSendMessage(inputText)}
              className="btn btn-primary"
              style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Send size={16} />
            </button>
          </div>

          {/* Quick recommendations queries triggers */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '12px' }}>
            {quickTriggers.map((t, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(t)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default AICoach;
