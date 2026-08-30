import React, { useState, useEffect } from 'react';
import { 
  Coins, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  Plus, 
  Calendar, 
  DollarSign, 
  ChevronRight,
  Shield,
  RefreshCw,
  Sparkles,
  Link2
} from 'lucide-react';
import type { LifeOSData, Transaction } from '../db/db';
import { dbService } from '../db/dbService';
import { aiService } from '../services/aiService';
import type { FinanceAnalysis } from '../services/aiService';

interface FinanceProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

export const Finance: React.FC<FinanceProps> = ({ data, setData, awardXp }) => {
  const [activeSubTab, setActiveSubTab] = useState<'ledger' | 'banking' | 'ai_advisor'>('ledger');
  const [showAddTx, setShowAddTx] = useState(false);
  const [txLabel, setTxLabel] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');

  // Banking Sandbox states
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [syncingBank, setSyncingBank] = useState(false);
  const [connectedBanks, setConnectedBanks] = useState<string[]>([]);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  // Compound Simulator parameters
  const [dailySavings, setDailySavings] = useState(500);
  const [yearsProjected, setYearsProjected] = useState(5);

  // AI Advice states
  const [advisorReport, setAdvisorReport] = useState<FinanceAnalysis | null>(null);
  const [loadingAdvisor, setLoadingAdvisor] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  // Sync AI suggestions on load
  useEffect(() => {
    if (!advisorReport && activeSubTab === 'ai_advisor') {
      handleGetFinanceAnalysis();
    }
  }, [activeSubTab]);

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(txAmount);
    if (!txLabel.trim() || isNaN(amt) || amt <= 0) return;

    const newTx: Transaction = {
      id: `t_${Date.now()}`,
      label: txLabel,
      amount: amt,
      type: txType,
      date: today
    };

    const updated = { ...data };
    updated.transactions = [newTx, ...updated.transactions];
    
    // Auto trigger habit
    if (amt >= 500 && txType === 'income') {
      const financeHabit = updated.habits.find(h => h.id === 'h_finance');
      if (financeHabit) {
        if (!updated.dailyLogs[today]) {
          updated.dailyLogs[today] = {
            date: today,
            waterIntake: 0,
            sleepHours: 7,
            workoutMinutes: 0,
            mood: 'Neutral',
            energy: 6,
            habitsCompleted: []
          };
        }
        if (!updated.dailyLogs[today].habitsCompleted.includes('h_finance')) {
          updated.dailyLogs[today].habitsCompleted.push('h_finance');
          financeHabit.streak += 1;
          if (financeHabit.streak > financeHabit.bestStreak) {
            financeHabit.bestStreak = financeHabit.streak;
          }
          if (!financeHabit.history.includes(today)) financeHabit.history.push(today);
        }
      }
    }

    setData(updated);
    setTxLabel('');
    setTxAmount('');
    setShowAddTx(false);
    awardXp(40, `Transaction logged: ${txLabel} (₹${amt})`);
  };

  // Open Banking Sandbox simulation
  const handleConnectBank = () => {
    if (!selectedBank) return;
    setOtpSent(true);
  };

  const handleVerifyBankOtp = () => {
    if (!otpInput) return;
    setSyncingBank(true);
    setOtpSent(false);

    // Simulate OTP validation and transaction fetching
    setTimeout(() => {
      setSyncingBank(false);
      setConnectedBanks([...connectedBanks, selectedBank]);
      setOtpInput('');

      // Add sandbox transactions
      const sandboxTx: Transaction[] = [
        { id: `t_sb1_${Date.now()}`, label: `UPI Sync: Starbucks Coffee (${selectedBank})`, amount: 350, type: 'expense', date: today },
        { id: `t_sb2_${Date.now()}`, label: `Salary Credit: Twin Digital Intern (${selectedBank})`, amount: 15000, type: 'income', date: today },
        { id: `t_sb3_${Date.now()}`, label: `Auto-debit: LeetCode Premium (${selectedBank})`, amount: 1400, type: 'expense', date: today }
      ];

      const updated = { ...data };
      updated.transactions = [...sandboxTx, ...updated.transactions];
      setData(updated);

      awardXp(150, `Connected ${selectedBank} via Open Banking Sandbox API: Imported 3 records.`);
      setSelectedBank('');
    }, 1800);
  };

  // Fetch AI Financial Health Review
  const handleGetFinanceAnalysis = async () => {
    setLoadingAdvisor(true);
    try {
      const apiKey = dbService.getActiveAiConfig().key;
      const analysis = await aiService.getFinanceAnalysis(data, apiKey);
      setAdvisorReport(analysis);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAdvisor(false);
    }
  };

  // Calculate stats
  const totalIncome = data.transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = data.transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const currentSavings = totalIncome - totalExpense;
  
  // Custom onboarding goals checks
  const account = dbService.getCurrentUserAccount();
  const targetSavings = account?.onboarding?.finance.savingsTarget || 50000;
  const savingsPercent = Math.min(100, Math.round((currentSavings / targetSavings) * 100));

  // Future projections calculations
  const annualSavings = dailySavings * 365;
  const annualRate = 0.08;
  
  const generateProjectionData = () => {
    const points = [];
    let principal = currentSavings;
    for (let year = 0; year <= yearsProjected; year++) {
      if (year > 0) {
        principal = (principal + annualSavings) * (1 + annualRate);
      }
      points.push({ year, value: Math.round(principal) });
    }
    return points;
  };

  const projections = generateProjectionData();
  const maxProjected = Math.max(...projections.map(p => p.value), 10000);

  const chartWidth = 400;
  const chartHeight = 150;
  const padding = 20;

  const pointsSvgStr = projections.map((p, idx) => {
    const x = padding + (idx / yearsProjected) * (chartWidth - padding * 2);
    const y = chartHeight - padding - (p.value / maxProjected) * (chartHeight - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Wealth & Finance Hub</h1>
          <p style={{ color: 'var(--text-muted)' }}>UPI & Open Banking sandboxes, transaction registers, and predictive compounding engines.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddTx(true)}>
          <Plus size={16} /> Log Transaction
        </button>
      </div>

      {/* Sub tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '28px' }}>
        {[
          { id: 'ledger', label: 'Ledger Activity', icon: Coins },
          { id: 'banking', label: 'Open Banking API Sync', icon: Link2 },
          { id: 'ai_advisor', label: 'AI Wealth Advisor', icon: Sparkles }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className="glass-card"
              style={{
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: isSelected ? '#fff' : 'var(--text-muted)',
                borderColor: isSelected ? 'var(--secondary)' : 'var(--border-color)',
                background: isSelected ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.01)',
                cursor: 'pointer',
                transition: 'var(--transition)'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Stats panel */}
      <div className="grid-3" style={{ marginBottom: '32px' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Net Balance</span>
            <Wallet size={16} />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800' }}>₹{currentSavings.toLocaleString()}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--success)', marginTop: '8px' }}>
            <TrendingUp size={12} /> Target progress: {savingsPercent}% (Goal: ₹{targetSavings.toLocaleString()})
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Income Flow</span>
            <ArrowUpRight color="var(--success)" size={18} />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--success)' }}>₹{totalIncome.toLocaleString()}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>From active salaries & stipends</span>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', marginBottom: '8px' }}>
            <span>Expense Ledger</span>
            <ArrowDownRight color="var(--danger)" size={18} />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--danger)' }}>₹{totalExpense.toLocaleString()}</h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Logged across category files</span>
        </div>
      </div>

      {/* Sub-tab 1: Ledger */}
      {activeSubTab === 'ledger' && (
        <div className="grid-2">
          {/* Compound Simulator */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Digital Twin Compound Growth Simulator</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Daily Savings Target (₹)
                </label>
                <input 
                  type="number" 
                  style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                  value={dailySavings}
                  onChange={(e) => setDailySavings(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Projection Horizon
                </label>
                <select
                  style={{ width: '100%', padding: '10px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                  value={yearsProjected}
                  onChange={(e) => setYearsProjected(parseInt(e.target.value))}
                >
                  <option value="1">1 Year</option>
                  <option value="5">5 Years</option>
                  <option value="10">10 Years</option>
                </select>
              </div>
            </div>

            <div style={{ border: '1px solid var(--border-color)', borderRadius: '10px', padding: '16px', marginBottom: '16px', background: 'rgba(255,255,255,0.01)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                <span>Investment Projection ({yearsProjected}Y)</span>
                <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>₹{projections[projections.length - 1].value.toLocaleString()}</span>
              </div>

              {/* Custom SVG Line Chart */}
              <svg width="100%" height={chartHeight} style={{ overflow: 'visible' }}>
                <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="rgba(255,255,255,0.05)" />
                <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="rgba(255,255,255,0.1)" />

                <path
                  d={`M ${padding},${chartHeight - padding} L ${pointsSvgStr} L ${chartWidth - padding},${chartHeight - padding} Z`}
                  fill="url(#area-grad)"
                  opacity="0.15"
                />

                <polyline fill="none" stroke="url(#line-grad)" strokeWidth="2.5" points={pointsSvgStr} />

                <defs>
                  <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                  <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {projections.map((p, idx) => {
                  const x = padding + (idx / yearsProjected) * (chartWidth - padding * 2);
                  const y = chartHeight - padding - (p.value / maxProjected) * (chartHeight - padding * 2);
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
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              💡 Compounded monthly at 8% per annum. Log consistent transfers to maintain target trajectories.
            </p>
          </div>

          {/* Ledger feed */}
          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Ledger Activity Feed</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '380px', overflowY: 'auto' }}>
              {data.transactions.map((t) => (
                <div 
                  key={t.id} 
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                >
                  <div>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', display: 'block' }}>{t.label}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.date}</span>
                  </div>
                  <span style={{ fontWeight: 'bold', fontSize: '1rem', color: t.type === 'income' ? 'var(--success)' : 'var(--danger)' }}>
                    {t.type === 'income' ? '+' : '-'} ₹{t.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Banking Sandbox */}
      {activeSubTab === 'banking' && (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="glass-card" style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={20} color="var(--primary)" /> Secure Banking Integrations (Sandbox)
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Design mockup for connecting bank, credit card, and UPI APIs securely. Connect a test institution below to pull sandbox transactions.
            </p>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label className="label-text">Select Sandbox Institution</label>
              <select
                value={selectedBank}
                onChange={e => setSelectedBank(e.target.value)}
                style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
              >
                <option value="">-- Choose Institution --</option>
                <option value="HDFC Bank Sandbox">HDFC Bank Core API</option>
                <option value="ICICI Open Banking Portal">ICICI Open Banking Portal</option>
                <option value="Google Pay UPI Engine">Google Pay UPI Engine</option>
                <option value="Chase Sandbox Core">Chase API Core</option>
              </select>
            </div>

            {selectedBank && !otpSent && !syncingBank && (
              <button onClick={handleConnectBank} className="btn btn-primary" style={{ width: '100%' }}>
                Initialize Sandbox Handshake Link
              </button>
            )}

            {otpSent && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: 'rgba(59,130,246,0.06)', border: '1px solid var(--border-color-hover)', padding: '12px', borderRadius: '8px', fontSize: '0.85rem' }}>
                  🔐 Sandbox credentials triggered. Enter test code <strong>123456</strong> to verify.
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="text"
                    placeholder="Enter 6-digit Sandbox OTP"
                    value={otpInput}
                    onChange={e => setOtpInput(e.target.value)}
                    style={{ flex: 1, padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                  />
                  <button onClick={handleVerifyBankOtp} className="btn btn-primary">
                    Verify & Connect
                  </button>
                </div>
              </div>
            )}

            {syncingBank && (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <RefreshCw className="animate-spin" size={28} color="var(--secondary)" style={{ display: 'block', margin: '0 auto 12px' }} />
                <span>Synchronizing sandbox transaction pipelines...</span>
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '10px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '12px' }}>Connected APIs Status</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {connectedBanks.map((bank, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>🟢 {bank}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>API Status: Healthy (Syncing)</span>
                  </div>
                ))}
                {!connectedBanks.length && (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-sub)' }}>No active banking APIs synchronized.</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 3: AI Wealth Advisor */}
      {activeSubTab === 'ai_advisor' && (
        <div style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="var(--secondary)" /> AI Financial Wealth Advisor
            </h3>
            
            {loadingAdvisor ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <RefreshCw className="animate-spin" size={24} color="var(--secondary)" style={{ display: 'block', margin: '0 auto 12px' }} />
                <span>Evaluating spending velocity parameters...</span>
              </div>
            ) : advisorReport ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>HEALTH SCORE</span>
                    <span style={{ fontSize: '2rem', fontWeight: 'bold', color: advisorReport.healthScore > 75 ? 'var(--success)' : 'var(--warning)' }}>
                      {advisorReport.healthScore}/100
                    </span>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>SAVINGS VELOCITY RATE</span>
                    <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                      {advisorReport.savingsRate}%
                    </span>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '6px' }}>Spending Profile Diagnostic</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    {advisorReport.spendingHabits}
                  </p>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '8px', color: 'var(--secondary)' }}>Automated Budget Suggestions</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {advisorReport.budgetSuggestions.map((s, idx) => <li key={idx}>{s}</li>)}
                  </ul>
                </div>

                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '8px', color: 'var(--accent)' }}>Investment Recommendations</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {advisorReport.savingsRecommendations.map((s, idx) => <li key={idx}>{s}</li>)}
                  </ul>
                </div>
              </div>
            ) : (
              <button onClick={handleGetFinanceAnalysis} className="btn btn-primary" style={{ width: '100%' }}>
                Synthesize Advisor Profile
              </button>
            )}
          </div>
        </div>
      )}

      {/* Add Tx Overlay */}
      {showAddTx && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <div className="glass-card" style={{ width: '400px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Log Transaction Ledger</h3>
            <form onSubmit={handleAddTransaction} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Transaction Label</label>
                <input 
                  type="text" 
                  style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                  placeholder="e.g. Scholarship award credits" 
                  value={txLabel}
                  onChange={(e) => setTxLabel(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Amount (₹)</label>
                  <input 
                    type="number" 
                    style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                    placeholder="e.g. 500" 
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Type</label>
                  <select 
                    style={{ width: '100%', padding: '10px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as any)}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Commit Record</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddTx(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Finance;
