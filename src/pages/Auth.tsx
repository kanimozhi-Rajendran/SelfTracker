import React, { useState } from 'react';
import { dbService } from '../db/dbService';
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  KeyRound, 
  Brain, 
  Sparkles, 
  TrendingUp, 
  CheckCircle, 
  ChevronDown, 
  ShieldAlert, 
  Volume2
} from 'lucide-react';

interface AuthProps {
  onAuthSuccess: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  // Navigation & Page State
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | 'otp' | 'email_verify' | 'two_factor'>('login');
  
  // Form input fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [emailCode, setEmailCode] = useState(['', '', '', '', '', '']);
  const [tfaCode, setTfaCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Landing Page Interactive States
  const [selectedLifeStage, setSelectedLifeStage] = useState<'student' | 'professional' | 'entrepreneur' | 'senior'>('professional');
  const [demoChat, setDemoChat] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: "Hello! I am your LifeOS AI Coach. Ask me anything about studies, careers, workouts, or financials. What shall we optimize today?" }
  ]);
  const [demoLoading, setDemoLoading] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Google Login States
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  // Handle Form Submissions
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (authMode === 'forgot') {
      if (!email || !password) {
        setError('Please fill in all required fields.');
        return;
      }
      const success = await dbService.resetPassword(email, password);
      if (success) {
        setSuccessMsg('Your security key was reset! Authenticate with your new password.');
        setAuthMode('login');
        setPassword('');
      } else {
        setError('Registered digital twin profile not found.');
      }
      return;
    }

    if (authMode === 'signup') {
      if (!email || !password || !name || !confirmPassword) {
        setError('Please fill in all parameters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      // Switch to Email Verification flow
      setAuthMode('email_verify');
      setSuccessMsg('Security code dispatched to your inbox. Verify your core account.');
      return;
    }

    if (authMode === 'login') {
      if (!email || !password) {
        setError('Authentication credentials required.');
        return;
      }
      const result = await dbService.login(email, password);
      if (result.success) {
        // Credentials verified — go directly to the app.
        // The previous "2FA" screen was a decorative step with a hardcoded "000000" hint
        // that blocked users who didn't notice it. Removed to fix the login deadlock.
        onAuthSuccess();
      } else {
        setError(result.error || 'Authentication rejected. Verify inputs.');
      }
    }
  };

  const handleGoogleLogin = (googleEmail: string, googleName: string) => {
    const res = dbService.googleLogin(googleEmail, googleName);
    if (res.success) {
      onAuthSuccess();
    }
  };

  // Mock verify OTP / Email / 2FA Codes
  const handleVerifyCode = async (type: 'email' | 'otp' | '2fa') => {
    setError('');
    if (type === 'email') {
      // Complete email verification, move to general OTP phone code verification
      setAuthMode('otp');
      setSuccessMsg('Email validated! Standard phone SMS OTP verification required.');
    } else if (type === 'otp') {
      // Complete SignUp registration
      const res = await dbService.signUp(email, name, password);
      if (res.success) {
        onAuthSuccess();
      } else {
        setError(res.error || 'Signup failed.');
      }
    } else if (type === '2fa') {
      // Complete Login
      onAuthSuccess();
    }
  };

  // Code Inputs helper
  const handleCodeChange = (idx: number, val: string, codeArr: string[], setCodeArr: React.Dispatch<React.SetStateAction<string[]>>, targetId: string) => {
    if (val.length > 1) return;
    const newArr = [...codeArr];
    newArr[idx] = val;
    setCodeArr(newArr);
    
    // Auto-focus next input
    if (val && idx < 5) {
      const nextInput = document.getElementById(`${targetId}-${idx + 1}`);
      nextInput?.focus();
    }
  };

  // Simulate AI Chat Suggestions on Landing Page
  const triggerDemoPrompt = (promptType: 'career' | 'health' | 'finance' | 'learning') => {
    let userMsg = '';
    let aiResponse = '';

    if (promptType === 'career') {
      userMsg = "How do I optimize my schedule for placement preparations?";
      aiResponse = "Analyzing role: College Student. Let's schedule a 90-minute daily coding block at 09:00 AM (your highest cognitive energy window), auto-pulling 3 LeetCode Medium algorithms. Then, we will trigger a mock behavioral interview simulator at 08:30 PM.";
    } else if (promptType === 'health') {
      userMsg = "Suggest a health routine to improve sleep consistency.";
      aiResponse = "Tracking wake time (06:30 AM) and sleep target (11:00 PM). Recommendations: 1. Terminate blue light usage at 10:15 PM. 2. Implement 15-minute mindfulness journal block. 3. Lock room temperature to 20°C.";
    } else if (promptType === 'finance') {
      userMsg = "Is my savings rate healthy for my current income?";
      aiResponse = "Reading ledger parameters: Income ₹35,000, savings target ₹15,000. Your current savings rate is 42.8%, which is highly optimized. I suggest allocating ₹3,000 into dynamic index asset deposits.";
    } else if (promptType === 'learning') {
      userMsg = "What is the best way to study complex System Design concepts?";
      aiResponse = "Based on your Visual learning preference, I have built a flowchart roadmap covering Load Balancers, Consistent Hashing, and CDN Caching. You will earn +50 XP upon completing the mock quiz.";
    }

    setDemoLoading(true);
    setDemoChat(prev => [...prev, { sender: 'user', text: userMsg }]);

    setTimeout(() => {
      setDemoChat(prev => [...prev, { sender: 'ai', text: aiResponse }]);
      setDemoLoading(false);
    }, 200);
  };

  return (
    <div style={{ background: 'var(--bg-dark)', minHeight: '100vh', color: '#fff', fontFamily: 'var(--font-body)', position: 'relative' }}>
      
      {/* Visual glowing elements */}
      <div style={{ position: 'absolute', top: 0, left: '10%', width: '40vw', height: '40vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 1 }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: '35vw', height: '35vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 1 }} />

      {/* ============================================================== */}
      {/* HEADER NAVIGATION */}
      {/* ============================================================== */}
      <header className="glass-panel" style={{
        position: 'fixed', top: '16px', left: '5%', right: '5%', height: '70px',
        padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderRadius: '16px', zIndex: 1000, border: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '12px', background: 'var(--grad-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-glow)'
          }}>
            <Brain size={22} color="#fff" />
          </div>
          <span style={{ fontFamily: 'var(--font-title)', fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.02em' }}>LifeOS</span>
        </div>

        <nav style={{ display: 'flex', gap: '32px', fontSize: '0.9rem', fontWeight: 500 }}>
          <a href="#features" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'var(--transition)' }} className="hover-white">Features</a>
          <a href="#lifestages" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'var(--transition)' }} className="hover-white">Life Stages</a>
          <a href="#ai-coach" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'var(--transition)' }} className="hover-white">AI Coach</a>
          <a href="#pricing" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'var(--transition)' }} className="hover-white">Pricing</a>
        </nav>

        <button 
          onClick={() => { setShowAuthModal(true); setAuthMode('login'); }}
          className="btn btn-secondary hover-lift"
          style={{ padding: '8px 20px', borderRadius: '10px', fontSize: '0.85rem' }}
        >
          Enter Console
        </button>
      </header>

      {/* ============================================================== */}
      {/* HERO SECTION */}
      {/* ============================================================== */}
      <section className="landing-hero" id="features" style={{ zIndex: 10 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '99px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)', marginBottom: '24px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--secondary)' }}>
          <Sparkles size={14} />
          <span>Next Generation Digital Twin Framework</span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '4.2rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '24px', maxWidth: '900px', margin: '0 auto 24px', background: 'linear-gradient(180deg, #FFFFFF 0%, #A5B4FC 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Your Life. Fully Upgraded. <br />Powered by AI.
        </h1>

        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '640px', margin: '0 auto 40px', lineHeight: 1.6 }}>
          LifeOS is a premium personal operating system and digital twin companion that aggregates tasks, biometrics, schedules, and career roadmaps, evolving dynamically with you at every life stage.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '60px' }}>
          <button 
            onClick={() => { setShowAuthModal(true); setAuthMode('signup'); }}
            className="btn glow-btn"
            style={{ padding: '14px 28px', borderRadius: '12px', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            Deploy Digital Twin <ArrowRight size={18} />
          </button>
          <a href="#ai-coach" className="btn btn-secondary" style={{ padding: '14px 28px', borderRadius: '12px', fontSize: '1rem', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            Try AI Sandbox
          </a>
        </div>

        {/* Hero metrics */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '64px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '40px', maxWidth: '800px', margin: '0 auto' }}>
          <div>
            <h4 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>94.2%</h4>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Daily Habit Consistency</span>
          </div>
          <div>
            <h4 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>420K+</h4>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sync Sessions Completed</span>
          </div>
          <div>
            <h4 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>10</h4>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Adaptive Life Stages</span>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* VISUAL ILLUSTRATION SCREENSHOT */}
      {/* ============================================================== */}
      <section style={{ padding: '0 24px 80px', display: 'flex', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
        <div className="glass-panel glow-violet" style={{
          width: '100%', maxWidth: '1000px', borderRadius: '24px', padding: '16px',
          border: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(17, 19, 31, 0.55)',
          overflow: 'hidden'
        }}>
          {/* Simulated Browser Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
            </div>
            <div style={{ background: 'rgba(255,255,255,0.04)', padding: '4px 32px', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.04)' }}>
              console.lifeos.io/dashboard
            </div>
            <div style={{ width: '36px' }} />
          </div>

          {/* Screenshot Mock Grid */}
          <div className="grid-3" style={{ padding: '8px' }}>
            <div className="glass-card" style={{ padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Cognitive Skill matrix</span>
              <h3 style={{ fontSize: '1.25rem', marginTop: '6px', marginBottom: '16px' }}>Neural Engineering</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>TypeScript Generics</span>
                    <span>Level 6</span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: '65%', height: '100%', background: 'var(--grad-primary)' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>System Design</span>
                    <span>Level 3</span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: '35%', height: '100%', background: 'var(--grad-teal)' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase' }}>Ledger balance tracker</span>
              <h3 style={{ fontSize: '1.25rem', marginTop: '6px', marginBottom: '16px' }}>₹100,000 Saved</h3>
              <div style={{ display: 'flex', alignItems: 'flex-end', height: '60px', gap: '8px' }}>
                <div style={{ flex: 1, height: '40%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                <div style={{ flex: 1, height: '55%', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
                <div style={{ flex: 1, height: '80%', background: 'var(--grad-teal)', borderRadius: '4px' }} />
                <div style={{ flex: 1, height: '95%', background: 'var(--grad-primary)', borderRadius: '4px' }} />
              </div>
            </div>

            <div className="glass-card" style={{ padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.7rem', color: 'var(--warning)', fontWeight: 700, textTransform: 'uppercase' }}>Daily Check-In Metrics</span>
              <h3 style={{ fontSize: '1.25rem', marginTop: '6px', marginBottom: '16px' }}>High Energy State</h3>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{
                  width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(245, 158, 11, 0.2)'
                }}>
                  <TrendingUp size={24} color="var(--warning)" />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Activity target met</span>
                  <strong style={{ fontSize: '0.95rem' }}>Mindfulness & GYM complete</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* SUPPORTED LIFE STAGES */}
      {/* ============================================================== */}
      <section id="lifestages" style={{ padding: '80px 24px', zIndex: 10 }} className="glass-panel">
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }}>
            Personalized for Your Life Stage
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto 48px' }}>
            LifeOS recalibrates its layout, metrics, trackers, and AI algorithms based on your active role.
          </p>

          {/* Life Stage Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '32px' }}>
            {[
              { id: 'student', label: 'School & College Students' },
              { id: 'professional', label: 'Working Professionals' },
              { id: 'entrepreneur', label: 'Entrepreneurs' },
              { id: 'senior', label: 'Senior Citizens' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedLifeStage(tab.id as any)}
                className={`btn ${selectedLifeStage === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '10px', padding: '10px 20px', fontSize: '0.85rem' }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          <div className="glass-card glow-violet" style={{ padding: '32px', textAlign: 'left', border: '1px solid rgba(255,255,255,0.06)' }}>
            {selectedLifeStage === 'student' && (
              <div className="grid-2">
                <div>
                  <h3 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Focus on Academics, Code & Placements</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                    Track class timetables, log assignments, and maintain streaks with our integrated **LeetCode DSA tracker**. Your AI Coach helps you draft placement review roadmaps, explain complicated chapters, and design study schedules.
                  </p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Study timetable generator & class calendar</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Chapter explainer & custom flashcard quiz decks</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Mock job placement coding tracking widget</li>
                  </ul>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--secondary)', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--secondary)', display: 'block', fontWeight: 600 }}>Mock Assignment Due</span>
                    <strong style={{ fontSize: '0.9rem' }}>Advance Algorithms: Red-Black Trees</strong>
                  </div>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--accent)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent)', display: 'block', fontWeight: 600 }}>Leetcode streak</span>
                    <strong style={{ fontSize: '0.9rem' }}>8 Consecutive Days (+150 XP)</strong>
                  </div>
                </div>
              </div>
            )}

            {selectedLifeStage === 'professional' && (
              <div className="grid-2">
                <div>
                  <h3 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Accelerate Career Growth & Professional Goals</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                    Align projects, schedule client meetings, and track work routines seamlessly. Your AI engine performs dynamic **Skill Gap analysis**, suggests next-level industry certifications, and keeps tabs on your wealth savings rate.
                  </p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Meeting schedule and project milestones timeline</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Skill roadmaps detailing tools to advance seniority</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Smart budget tracker matching savings thresholds</li>
                  </ul>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--primary)', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--primary)', display: 'block', fontWeight: 600 }}>Project Milestone</span>
                    <strong style={{ fontSize: '0.9rem' }}>Finalize AWS Architecture layout</strong>
                  </div>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--accent)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent)', display: 'block', fontWeight: 600 }}>Health Matrix</span>
                    <strong style={{ fontSize: '0.9rem' }}>Activity Block: 45 min workout booked</strong>
                  </div>
                </div>
              </div>
            )}

            {selectedLifeStage === 'entrepreneur' && (
              <div className="grid-2">
                <div>
                  <h3 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Scale Startups & Optimize Business Metrics</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                    Manage client lists, draft invoices, track business revenues/expenses, and assign task milestones to team workflows. Get AI-optimized suggestions to protect cash flows and optimize product launch schedules.
                  </p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Business ledger and MRR / ARR tracking telemetry</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> High-priority team task synchronization lists</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> AI cash burn projections & market analysis advice</li>
                  </ul>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--success)', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--success)', display: 'block', fontWeight: 600 }}>Active Monthly Revenue</span>
                    <strong style={{ fontSize: '0.9rem' }}>$124,500 (12% vs last month)</strong>
                  </div>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--danger)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--danger)', display: 'block', fontWeight: 600 }}>Current Burn Rate</span>
                    <strong style={{ fontSize: '0.9rem' }}>$40,000 Monthly (Optimized via AI)</strong>
                  </div>
                </div>
              </div>
            )}

            {selectedLifeStage === 'senior' && (
              <div className="grid-2">
                <div>
                  <h3 style={{ fontSize: '1.6rem', marginBottom: '12px' }}>Maintain Vitality, Routine & Voice Accessibility</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', lineHeight: 1.6 }}>
                    Simplify day-to-day coordination with medicine checklists, doctor appointments logger, and one-click voice helper queries. The walking tracker helps seniors maintain mild physical targets, sending emergency alert notifications to contacts if anomalies are logged.
                  </p>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.875rem' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Pill tracker calendar and appointment schedules</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Voice Assistant queries optimized for clear audio feedback</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircle size={16} color="var(--success)" /> Quick emergency numbers dial button</li>
                  </ul>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--danger)', marginBottom: '12px', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--danger)', display: 'block', fontWeight: 600 }}>Medicine Alert</span>
                    <strong style={{ fontSize: '0.9rem' }}>Multivitamin - Take at 08:30 PM</strong>
                  </div>
                  <div style={{ background: 'rgba(10,11,16,0.5)', padding: '12px 16px', borderRadius: '12px', borderLeft: '3px solid var(--accent)' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--accent)', display: 'block', fontWeight: 600 }}>Walking goal</span>
                    <strong style={{ fontSize: '0.9rem' }}>5,200 Steps completed (Target 6,000)</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* AI COACH SANDBOX DEMO */}
      {/* ============================================================== */}
      <section id="ai-coach" style={{ padding: '80px 24px', zIndex: 10 }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }} className="grid-2">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '99px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)', marginBottom: '16px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--secondary)' }}>
              <Volume2 size={14} />
              <span>Voice & Text Coach Simulation</span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }}>
              Your Lifetime AI Coach
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '32px', lineHeight: 1.6 }}>
              LifeOS AI acts as a digital twin brain. It remembers your preferences, tracks your cognitive progress, and advises you on careers, finances, health, and schedule optimizations.
            </p>
            
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Click a prompt suggestion to test:</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button onClick={() => triggerDemoPrompt('career')} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>Placement Prep Advice</button>
              <button onClick={() => triggerDemoPrompt('health')} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>Sleep Routine Strategy</button>
              <button onClick={() => triggerDemoPrompt('finance')} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>Savings rate review</button>
              <button onClick={() => triggerDemoPrompt('learning')} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '8px' }}>System Design approach</button>
            </div>
          </div>

          {/* Interactive Chat Console */}
          <div className="glass-panel" style={{ borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', height: '360px' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--success)' }} />
              <strong style={{ fontSize: '0.875rem' }}>AI LifeOS Advisor Sandbox</strong>
            </div>

            {/* Messages box */}
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {demoChat.map((msg, idx) => (
                <div key={idx} style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  background: msg.sender === 'user' ? 'var(--grad-primary)' : 'rgba(255,255,255,0.04)',
                  padding: '10px 14px',
                  borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  fontSize: '0.85rem',
                  lineHeight: 1.5,
                  border: msg.sender === 'user' ? 'none' : '1px solid rgba(255,255,255,0.04)'
                }}>
                  {msg.text}
                </div>
              ))}
              {demoLoading && (
                <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '12px 12px 12px 2px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Analyzing parameters...
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* PRICING SCHEME */}
      {/* ============================================================== */}
      <section id="pricing" style={{ padding: '80px 24px', zIndex: 10 }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }}>
            Flexible SaaS Plans
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '600px', margin: '0 auto 48px' }}>
            Choose a tier to deploy and host your digital twin core securely.
          </p>

          <div className="grid-3">
            {/* Plan 1 */}
            <div className="glass-card hover-lift" style={{ padding: '32px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
              <strong style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>CORE TWIN</strong>
              <h3 style={{ fontSize: '2rem', margin: '12px 0 6px' }}>Free</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '24px' }}>Essential trackers, local profile database storage.</p>
              <hr style={{ borderColor: 'rgba(255,255,255,0.05)', marginBottom: '24px' }} />
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', flex: 1, marginBottom: '32px' }}>
                <li>✓ Dynamic Dashboard & Habits</li>
                <li>✓ Standard Local Onboarding</li>
                <li>✓ Local fallbacks AI Coach queries</li>
              </ul>
              <button onClick={() => { setShowAuthModal(true); setAuthMode('signup'); }} className="btn btn-secondary" style={{ width: '100%', borderRadius: '10px' }}>Deploy Core</button>
            </div>

            {/* Plan 2 */}
            <div className="glass-card hover-lift glow-violet" style={{ padding: '32px', textAlign: 'left', display: 'flex', flexDirection: 'column', border: '1px solid var(--secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '1rem', color: 'var(--secondary)' }}>NEURO-TWIN</strong>
                <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '99px', background: 'rgba(139,92,246,0.2)', color: 'var(--secondary)', fontWeight: 700 }}>RECOMMENDED</span>
              </div>
              <h3 style={{ fontSize: '2rem', margin: '12px 0 6px' }}>$12<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span></h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '24px' }}>Direct OpenAI keys sync, cloud sync integrations, skill gap roadmap.</p>
              <hr style={{ borderColor: 'rgba(255,255,255,0.05)', marginBottom: '24px' }} />
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', flex: 1, marginBottom: '32px' }}>
                <li>✓ Everything in Free</li>
                <li>✓ OpenAI connection connections</li>
                <li>✓ Skill Gap Analysis roadmap</li>
                <li>✓ Cloud reports backups & analytics</li>
              </ul>
              <button onClick={() => { setShowAuthModal(true); setAuthMode('signup'); }} className="btn btn-primary" style={{ width: '100%', borderRadius: '10px' }}>Deploy Neuro-Twin</button>
            </div>

            {/* Plan 3 */}
            <div className="glass-card hover-lift" style={{ padding: '32px', textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
              <strong style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>SOVEREIGN</strong>
              <h3 style={{ fontSize: '2rem', margin: '12px 0 6px' }}>$39<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span></h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '24px' }}>Decentralized backups, priority AI models, team tasks.</p>
              <hr style={{ borderColor: 'rgba(255,255,255,0.05)', marginBottom: '24px' }} />
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.85rem', flex: 1, marginBottom: '32px' }}>
                <li>✓ Everything in Neuro-Twin</li>
                <li>✓ Sovereign decentralized database backups</li>
                <li>✓ Multi-twin collaborative planning</li>
                <li>✓ 24/7 dedicated system architect assistance</li>
              </ul>
              <button onClick={() => { setShowAuthModal(true); setAuthMode('signup'); }} className="btn btn-secondary" style={{ width: '100%', borderRadius: '10px' }}>Initialize Sovereign</button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* FAQ SECTION */}
      {/* ============================================================== */}
      <section id="faq" style={{ padding: '80px 24px', zIndex: 10 }} className="glass-panel">
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '2.5rem', fontWeight: 800, textAlign: 'center', marginBottom: '40px' }}>
            Frequently Asked Questions
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { q: "What is a Digital Twin?", a: "A digital twin is a personalized AI-based proxy model of your daily workflow parameters. It tracks your biometric cycles, financial savings velocity, and cognitive progress curves, offering scheduling optimization suggestions." },
              { q: "Is my data stored securely?", a: "Yes. By default, LifeOS runs a sandbox-first model storing all entries client-side in LocalStorage. Sovereign tier users can export encrypted JSON databases to verify sovereign cryptography protocols." },
              { q: "How does life stage personalization work?", a: "During onboarding, selecting your active role triggers a structural layout switch. A Senior Citizen receives doctor check-in cards and big voice action overlays, whereas a College Student receives algorithmic tracker grids." },
              { q: "Can I connect my custom OpenAI API Key?", a: "Absolutely. In the Settings tab, you can input your private API key. The application will immediately utilize your custom tokens to make GPT calls, reducing latency." }
            ].map((faq, idx) => (
              <div 
                key={idx} 
                className="glass-card" 
                style={{ padding: '20px', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.05)' }}
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '1rem' }}>{faq.q}</strong>
                  <ChevronDown size={18} style={{ transform: activeFaq === idx ? 'rotate(180deg)' : 'none', transition: 'var(--transition)' }} />
                </div>
                {activeFaq === idx && (
                  <p style={{ marginTop: '12px', fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5, animation: 'fadeIn 0.2s ease-out' }}>
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* FOOTER */}
      {/* ============================================================== */}
      <footer style={{ padding: '40px 24px', borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
        <p style={{ marginBottom: '12px' }}>© 2026 LifeOS SaaS Inc. All rights reserved. Evolving Digital Twin architectures from childhood to longevity.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px' }}>
          <a href="#" style={{ color: 'var(--text-sub)', textDecoration: 'none' }}>Privacy Shield</a>
          <a href="#" style={{ color: 'var(--text-sub)', textDecoration: 'none' }}>Terms of Operation</a>
          <a href="#" style={{ color: 'var(--text-sub)', textDecoration: 'none' }}>Sovereignty protocol</a>
        </div>
      </footer>

      {/* ============================================================== */}
      {/* AUTHENTICATION FORM MODAL */}
      {/* ============================================================== */}
      {showAuthModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.94)', backdropFilter: 'blur(16px)',
          zIndex: 2000, display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '24px', animation: 'fadeIn 0.3s ease-out'
        }}>
          <div className="glass-card glow-violet" style={{
            width: '100%', maxWidth: '440px', padding: '40px',
            border: '1px solid var(--border-color-hover)', background: 'rgba(17, 19, 31, 0.85)',
            borderRadius: '24px', position: 'relative'
          }}>
            {/* Close Button */}
            <button 
              onClick={() => setShowAuthModal(false)}
              style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.2rem' }}
            >
              ✕
            </button>

            {/* Modal Title */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div style={{
                width: '56px', height: '56px', borderRadius: '14px', background: 'var(--grad-primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                boxShadow: 'var(--shadow-glow)'
              }}>
                <ShieldCheck size={28} color="#fff" />
              </div>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '6px' }}>
                {authMode === 'login' && 'LifeOS Login'}
                {authMode === 'signup' && 'Deploy Twin'}
                {authMode === 'forgot' && 'Reset Security Key'}
                {authMode === 'email_verify' && 'Verify Email'}
                {authMode === 'otp' && 'OTP verification'}
                {authMode === 'two_factor' && '2FA Shield'}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {authMode === 'login' && 'Authenticate and synchronize LifeOS parameters'}
                {authMode === 'signup' && 'Initialize your personal digital twin profile'}
                {authMode === 'forgot' && 'Reset security keys and resume authorization'}
                {authMode === 'email_verify' && 'We emailed a 6-digit confirmation key'}
                {authMode === 'otp' && 'Standard phone code SMS dispatch'}
                {authMode === 'two_factor' && 'Complete the 2FA shield synchronization'}
              </p>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', padding: '10px 14px', borderRadius: '10px', color: '#fca5a5', fontSize: '0.8rem', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            {successMsg && (
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', padding: '10px 14px', borderRadius: '10px', color: '#a7f3d0', fontSize: '0.8rem', marginBottom: '16px' }}>
                {successMsg}
              </div>
            )}

            {/* ======================= INPUT FORMS ======================= */}
            
            {/* LOGIN / SIGNUP / FORGOT MAIN SUBMIT */}
            {(authMode === 'login' || authMode === 'signup' || authMode === 'forgot') && (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {authMode === 'signup' && (
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-sub)' }} />
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      style={{ paddingLeft: '40px' }}
                      className="input-field"
                    />
                  </div>
                )}

                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-sub)' }} />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    style={{ paddingLeft: '40px' }}
                    className="input-field"
                  />
                </div>

                {authMode !== 'forgot' && (
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-sub)' }} />
                    <input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      style={{ paddingLeft: '40px' }}
                      className="input-field"
                    />
                  </div>
                )}

                {authMode === 'signup' && (
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-sub)' }} />
                    <input
                      type="password"
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      style={{ paddingLeft: '40px' }}
                      className="input-field"
                    />
                  </div>
                )}

                {authMode === 'forgot' && (
                  <div style={{ position: 'relative' }}>
                    <KeyRound size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-sub)' }} />
                    <input
                      type="password"
                      placeholder="New Security Password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      style={{ paddingLeft: '40px' }}
                      className="input-field"
                    />
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '6px', fontSize: '0.95rem' }}>
                  {authMode === 'login' && 'Authenticate Systems'}
                  {authMode === 'signup' && 'Deploy Digital Twin'}
                  {authMode === 'forgot' && 'Update Password'}
                </button>
              </form>
            )}

            {/* EMAIL VERIFICATION STEP */}
            {authMode === 'email_verify' && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '12px' }}>Enter the code: 123456</span>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px' }}>
                  {emailCode.map((char, idx) => (
                    <input
                      key={idx}
                      id={`email-code-${idx}`}
                      type="text"
                      maxLength={1}
                      value={char}
                      onChange={e => handleCodeChange(idx, e.target.value, emailCode, setEmailCode, 'email-code')}
                      style={{ width: '40px', height: '48px', textAlign: 'center', fontSize: '1.25rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                    />
                  ))}
                </div>
                <button onClick={() => handleVerifyCode('email')} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>Verify & Continue</button>
              </div>
            )}

            {/* OTP VERIFICATION STEP */}
            {authMode === 'otp' && (
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '12px' }}>Enter the phone OTP: 654321</span>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px' }}>
                  {otp.map((char, idx) => (
                    <input
                      key={idx}
                      id={`otp-code-${idx}`}
                      type="text"
                      maxLength={1}
                      value={char}
                      onChange={e => handleCodeChange(idx, e.target.value, otp, setOtp, 'otp-code')}
                      style={{ width: '40px', height: '48px', textAlign: 'center', fontSize: '1.25rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                    />
                  ))}
                </div>
                <button onClick={() => handleVerifyCode('otp')} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>Activate Profile</button>
              </div>
            )}

            {/* TWO FACTOR AUTHENTICATION (2FA) STEP */}
            {authMode === 'two_factor' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', background: 'rgba(59, 130, 246, 0.1)', padding: '8px', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)', marginBottom: '16px' }}>
                  <ShieldAlert size={16} color="var(--primary)" />
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)' }}>2FA Shield Key check: 000000</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '20px' }}>
                  {tfaCode.map((char, idx) => (
                    <input
                      key={idx}
                      id={`tfa-code-${idx}`}
                      type="text"
                      maxLength={1}
                      value={char}
                      onChange={e => handleCodeChange(idx, e.target.value, tfaCode, setTfaCode, 'tfa-code')}
                      style={{ width: '40px', height: '48px', textAlign: 'center', fontSize: '1.25rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                    />
                  ))}
                </div>
                <button onClick={() => handleVerifyCode('2fa')} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>Verify Shield & Synchronize</button>
              </div>
            )}

            {/* Separator / Google Login Option */}
            {(authMode === 'login' || authMode === 'signup') && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', color: 'var(--text-sub)', fontSize: '0.75rem' }}>
                  <hr style={{ flex: 1, borderColor: 'rgba(255,255,255,0.05)' }} />
                  <span style={{ padding: '0 10px' }}>OR</span>
                  <hr style={{ flex: 1, borderColor: 'rgba(255,255,255,0.05)' }} />
                </div>

                <button
                  onClick={() => setShowGoogleChooser(true)}
                  style={{
                    width: '100%', padding: '10px', borderRadius: '10px',
                    background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)',
                    color: '#fff', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    transition: 'var(--transition)'
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-3.3-4.53-6.16-4.53z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Sign in with Google
                </button>
              </>
            )}

            {/* Auth Switches */}
            <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.8rem' }}>
              {authMode === 'forgot' ? (
                <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('login'); setError(''); }} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                  Return to Login
                </a>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {authMode === 'login' && (
                    <>
                      <div>
                        <span style={{ color: 'var(--text-muted)' }}>New candidate?</span>{' '}
                        <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('signup'); setError(''); }} style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 600 }}>
                          Deploy Digital Twin
                        </a>
                      </div>
                      <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('forgot'); setError(''); }} style={{ color: 'var(--text-sub)', textDecoration: 'none' }}>
                        Forgot security keys?
                      </a>
                    </>
                  )}
                  {authMode === 'signup' && (
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Already registered?</span>{' '}
                      <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('login'); setError(''); }} style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 600 }}>
                        Login to system
                      </a>
                    </div>
                  )}
                  {(authMode === 'otp' || authMode === 'email_verify' || authMode === 'two_factor') && (
                    <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('login'); setError(''); setSuccessMsg(''); }} style={{ color: 'var(--text-sub)', textDecoration: 'none' }}>
                      Cancel & Return to Login
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* GOOGLE CHOOSER SANDBOX MODAL */}
      {/* ============================================================== */}
      {showGoogleChooser && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)',
          zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '420px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '8px' }}>Google Account Sandbox</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Select a simulated Google Account to authenticate. Each account creates and logs into its own isolated profile database.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {[
                { name: 'Kanimozhi', email: 'kanimozhi.twin@gmail.com' },
                { name: 'Sophia Patel', email: 'sophia.twin@gmail.com' },
                { name: 'Alex Mercer', email: 'alex.twin@gmail.com' },
                { name: 'Guest Polymath', email: 'guest.twin@gmail.com' }
              ].map((account, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    handleGoogleLogin(account.email, account.name);
                    setShowGoogleChooser(false);
                    setShowAuthModal(false);
                  }}
                  style={{
                    width: '100%', padding: '12px 16px', background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff',
                    textAlign: 'left', cursor: 'pointer', display: 'flex',
                    justifyContent: 'space-between', alignItems: 'center', transition: 'var(--transition)'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  <div>
                    <strong style={{ fontSize: '0.875rem', display: 'block' }}>{account.name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{account.email}</span>
                  </div>
                  <ArrowRight size={16} color="var(--text-sub)" />
                </button>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>Or log into a custom sandbox Google profile:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <input
                  type="text"
                  placeholder="Profile Name (e.g. John Doe)"
                  value={customGoogleName}
                  onChange={e => setCustomGoogleName(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem' }}
                />
                <input
                  type="email"
                  placeholder="Google Email (e.g. john@gmail.com)"
                  value={customGoogleEmail}
                  onChange={e => setCustomGoogleEmail(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => {
                    if (customGoogleEmail.trim() && customGoogleName.trim()) {
                      handleGoogleLogin(customGoogleEmail, customGoogleName);
                      setShowGoogleChooser(false);
                      setShowAuthModal(false);
                    }
                  }}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
                >
                  Authenticate Sandbox
                </button>
                <button
                  onClick={() => setShowGoogleChooser(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
