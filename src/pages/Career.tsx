import React, { useState } from 'react';
import { 
  Briefcase, 
  FileText, 
  Sparkles, 
  ChevronRight, 
  Award, 
  BookOpen, 
  Search, 
  MessageSquare, 
  TrendingUp, 
  CheckCircle,
  Play,
  RotateCcw
} from 'lucide-react';
import type { LifeOSData } from '../db/db';

interface CareerProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface JobItem {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  type: string;
  matchScore: number;
}

export const Career: React.FC<CareerProps> = ({ data, setData, awardXp }) => {
  const [activeSubTab, setActiveSubTab] = useState<'resume' | 'jobs' | 'interview' | 'gap'>('resume');

  // Resume builder data
  const [resName, setResName] = useState(data.user.name);
  const [resTitle, setResTitle] = useState('Senior Software Architect');
  const [resExp, setResExp] = useState('5+ years coordinating TypeScript & AWS infrastructures');
  const [resSkills, setResSkills] = useState('React, Next.js, Distributed Systems, Python');

  // Job Search states
  const [searchQuery, setSearchQuery] = useState('');
  const jobs: JobItem[] = [
    { id: 'j_1', title: 'Senior SDE-2 Cloud Architect', company: 'Google Cloud Platform', location: 'Bengaluru, IN (Hybrid)', salary: '₹3,500,000 / year', type: 'Full-time', matchScore: 92 },
    { id: 'j_2', title: 'Software Engineer - ML Platforms', company: 'Anthropic', location: 'San Francisco, CA (Remote)', salary: '$180,000 / year', type: 'Full-time', matchScore: 85 },
    { id: 'j_3', title: 'Frontend Developer - Glassmorphism UI Specialist', company: 'Vercel', location: 'Remote', salary: '$140,000 / year', type: 'Contract', matchScore: 78 },
    { id: 'j_4', title: 'Software Engineer Intern', company: 'Microsoft', location: 'Hyderabad, IN', salary: '₹60,000 / month', type: 'Internship', matchScore: 95 }
  ];

  // Mock Interview chat states
  const [interviewRole, setInterviewRole] = useState('Frontend Engineer');
  const [chatLog, setChatLog] = useState<Array<{ sender: 'interviewer' | 'candidate'; text: string }>>([
    { sender: 'interviewer', text: "Welcome to the LifeOS Mock Interview panel. I am your AI interviewer. Let's start: Can you explain how you optimize React application render cycles?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [interviewLoading, setInterviewLoading] = useState(false);

  const handleSendInterviewMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    setChatLog(prev => [...prev, { sender: 'candidate', text: chatInput }]);
    setInterviewLoading(true);
    const userAns = chatInput;
    setChatInput('');

    setTimeout(() => {
      setInterviewLoading(false);
      let response = '';
      if (userAns.toLowerCase().includes('usememo') || userAns.toLowerCase().includes('callback') || userAns.toLowerCase().includes('virtual')) {
        response = "Excellent. You correctly identified caching hooks and DOM virtualization strategies. Next question: How do load balancers distribute active session traffic?";
        awardXp(40, "Completed mock interview answer cycle successfully.");
      } else {
        response = "A valid approach. However, consider exploring react render hooks like useMemo and useCallback to protect re-renders. Next question: How would you handle a distributed database deadlock?";
        awardXp(15, "Completed mock interview answer step.");
      }
      setChatLog(prev => [...prev, { sender: 'interviewer', text: response }]);
    }, 1200);
  };

  // Skill Gap Analysis checklist
  const targetSkills = [
    { name: 'Distributed Systems Architecture', required: 8, current: 4, action: 'Read load balancer & caching guides' },
    { name: 'TypeScript Generics & Types', required: 7, current: 6, action: 'Complete advanced conditional types chapter' },
    { name: 'React Server Actions & Suspense', required: 9, current: 7, action: 'Complete study roadmap mock quiz' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Career Command Center</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Build portfolios, seek placements, track skill gaps, and simulate behavioral interviews
          </p>
        </div>

        {/* Tab switchers */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <button 
            onClick={() => setActiveSubTab('resume')}
            style={{ background: activeSubTab === 'resume' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Portfolio Builder
          </button>
          <button 
            onClick={() => setActiveSubTab('jobs')}
            style={{ background: activeSubTab === 'jobs' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Job Board Seek
          </button>
          <button 
            onClick={() => setActiveSubTab('interview')}
            style={{ background: activeSubTab === 'interview' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Mock Interview
          </button>
          <button 
            onClick={() => setActiveSubTab('gap')}
            style={{ background: activeSubTab === 'gap' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Skill Gap Analysis
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. PORTFOLIO RESUME BUILDER */}
      {/* ======================================================== */}
      {activeSubTab === 'resume' && (
        <div className="grid-2">
          {/* Editor Form */}
          <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Resume Form Fields</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">Profile Name</label>
                <input type="text" value={resName} onChange={e => setResName(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="label-text">Target Title</label>
                <input type="text" value={resTitle} onChange={e => setResTitle(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="label-text">Summary & Experience Outline</label>
                <textarea 
                  value={resExp} 
                  onChange={e => setResExp(e.target.value)} 
                  style={{ width: '100%', height: '70px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none', outline: 'none' }}
                />
              </div>
              <div>
                <label className="label-text">Core Skills Ledger</label>
                <input type="text" value={resSkills} onChange={e => setResSkills(e.target.value)} className="input-field" />
              </div>
              <button 
                onClick={() => awardXp(30, "Compiled and exported PDF resume formats.")} 
                className="btn btn-primary"
                style={{ alignSelf: 'flex-start', marginTop: '10px' }}
              >
                Export PDF Resume
              </button>
            </div>
          </div>

          {/* Visual PDF Preview Mock */}
          <div className="glass-panel" style={{ padding: '32px', border: '1px solid rgba(255,255,255,0.06)', background: '#fff', color: '#111', borderRadius: '16px' }}>
            <div style={{ borderBottom: '2px solid #222', paddingBottom: '16px', marginBottom: '20px' }}>
              <h2 style={{ color: '#111', fontSize: '1.8rem', fontWeight: 800 }}>{resName}</h2>
              <span style={{ fontSize: '0.9rem', color: '#555', fontWeight: 600 }}>{resTitle}</span>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#222', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #ddd', paddingBottom: '4px', marginBottom: '8px' }}>Executive Summary</h4>
              <p style={{ fontSize: '0.85rem', color: '#333', lineHeight: 1.5 }}>{resExp}</p>
            </div>

            <div>
              <h4 style={{ color: '#222', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #ddd', paddingBottom: '4px', marginBottom: '8px' }}>Technical Skillset</h4>
              <p style={{ fontSize: '0.85rem', color: '#333' }}>{resSkills}</p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. JOB PLACEMENT SEEK */}
      {/* ======================================================== */}
      {activeSubTab === 'jobs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Search bar */}
          <div style={{ position: 'relative', maxWidth: '400px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-sub)' }} />
            <input 
              type="text" 
              placeholder="Search target company or titles..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input-field" 
              style={{ paddingLeft: '38px' }}
            />
          </div>

          {/* Job listings */}
          <div className="grid-2">
            {jobs.filter(j => j.title.toLowerCase().includes(searchQuery.toLowerCase()) || j.company.toLowerCase().includes(searchQuery.toLowerCase())).map(job => (
              <div key={job.id} className="glass-card hover-lift" style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.04)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '0.75rem', background: 'rgba(59,130,246,0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px' }}>{job.type}</span>
                    <strong style={{ fontSize: '0.8rem', color: 'var(--success)' }}>{job.matchScore}% Match Score</strong>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>{job.title}</h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>{job.company}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginTop: '6px' }}>{job.location} | {job.salary}</span>
                </div>
                <button 
                  onClick={() => awardXp(20, `Submitted mock resume file to: ${job.company}`)}
                  className="btn btn-secondary" 
                  style={{ width: '100%', marginTop: '16px', fontSize: '0.8rem', padding: '8px' }}
                >
                  Quick Apply with LifeOS Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. MOCK INTERVIEW INTERACTIVE */}
      {/* ======================================================== */}
      {activeSubTab === 'interview' && (
        <div className="grid-2">
          {/* Settings / Controls */}
          <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Simulator Settings</h3>
            <div>
              <label className="label-text">Target Interview Role</label>
              <input 
                type="text" 
                value={interviewRole}
                onChange={e => setInterviewRole(e.target.value)}
                placeholder="e.g. SDE-1 Frontend Developer"
                className="input-field" 
              />
            </div>
            
            <button 
              onClick={() => {
                setChatLog([{ sender: 'interviewer', text: `Welcome to the mock panel for ${interviewRole}. Let's begin: Can you describe your primary experience stack?` }]);
                awardXp(10, "Reset mock interview questions parameters.");
              }}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <RotateCcw size={14} />
              <span>Reset Simulator</span>
            </button>
          </div>

          {/* Interactive Chat Board */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '360px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>AI Panel Simulator: {interviewRole}</span>
            </div>

            <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {chatLog.map((msg, idx) => (
                <div 
                  key={idx} 
                  style={{
                    alignSelf: msg.sender === 'candidate' ? 'flex-end' : 'flex-start',
                    background: msg.sender === 'candidate' ? 'var(--grad-primary)' : 'rgba(255,255,255,0.03)',
                    padding: '8px 12px', borderRadius: '10px', fontSize: '0.8rem', maxWidth: '85%',
                    lineHeight: 1.5, border: msg.sender === 'candidate' ? 'none' : '1px solid rgba(255,255,255,0.04)'
                  }}
                >
                  {msg.text}
                </div>
              ))}
              {interviewLoading && (
                <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.02)', padding: '8px 12px', borderRadius: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Assessing response metrics...
                </div>
              )}
            </div>

            <form onSubmit={handleSendInterviewMessage} style={{ padding: '12px', borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: '10px' }}>
              <input 
                type="text" 
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Type your interview answer..."
                className="input-field" 
                style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }}><ChevronRight size={16} /></button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. SKILL GAP ROADMAP */}
      {/* ======================================================== */}
      {activeSubTab === 'gap' && (
        <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Target vs Current Skill Levels</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {targetSkills.map((sk, idx) => (
              <div 
                key={idx} 
                className="glass-panel" 
                style={{
                  padding: '16px 20px', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}
              >
                <div style={{ width: '40%' }}>
                  <strong style={{ fontSize: '0.9rem', display: 'block' }}>{sk.name}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Action: {sk.action}</span>
                </div>
                
                {/* Visual bar comparisons */}
                <div style={{ flex: 1, padding: '0 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    <span>Current: Lvl {sk.current}</span>
                    <span>Target: Lvl {sk.required}</span>
                  </div>
                  
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: '4px', position: 'relative' }}>
                    {/* Required target indicator */}
                    <div style={{ position: 'absolute', left: `${(sk.required/10)*100}%`, top: '-4px', width: '2px', height: '16px', background: 'var(--secondary)' }} title="Required target benchmark" />
                    {/* Current level display */}
                    <div style={{ width: `${(sk.current/10)*100}%`, height: '100%', background: 'var(--grad-teal)', borderRadius: '4px' }} />
                  </div>
                </div>

                <button 
                  onClick={() => awardXp(20, `Created learning task card for: ${sk.name}`)}
                  className="btn btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  Create Study task
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default Career;
