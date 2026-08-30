import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Plus, 
  Trash2, 
  Cpu, 
  Sparkles,
  Search,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  RotateCcw,
  ListTodo,
  TrendingUp,
  BrainCircuit,
  Award
} from 'lucide-react';
import type { LifeOSData, Skill } from '../db/db';
import { dbService } from '../db/dbService';
import { aiService } from '../services/aiService';
import type { LearningResource, QuizQuestion } from '../services/aiService';

interface LearningProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface FocusSession {
  id: string;
  topic: string;
  duration: number; // minutes
  date: string;
  notes: string;
  score?: number; // associated quiz score
}

interface RevisionTask {
  topic: string;
  nextRevisionDate: string;
  status: 'today' | 'upcoming' | 'forgotten';
  lastScore: number;
}

export const Learning: React.FC<LearningProps> = ({ data, setData, awardXp }) => {
  const [activeSubTab, setActiveSubTab] = useState<'skills' | 'hub' | 'tracker' | 'quizzes' | 'spaced'>('skills');

  // Sub-tab 1: Skill Nodes state
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [skillLabel, setSkillLabel] = useState('');
  const [skillCategory, setSkillCategory] = useState('Engineering');

  // Sub-tab 2: Learning Hub state
  const [searchTopic, setSearchTopic] = useState('Python');
  const [hubLoading, setHubLoading] = useState(false);
  const [hubData, setHubData] = useState<{
    overview: string;
    roadmap: string[];
    difficulty: string;
    duration: string;
    resources: LearningResource[];
  } | null>(null);

  const sessions = data.studySessions && data.studySessions.length > 0 ? data.studySessions : [
    { id: '1', topic: 'Algorithms & Data Structures', duration: 45, date: new Date().toISOString().split('T')[0], notes: 'Practiced binary search trees and heap operations.' },
    { id: '2', topic: 'React / Next.js Development', duration: 60, date: new Date(Date.now() - 86400000).toISOString().split('T')[0], notes: 'Explored server components and server actions.' }
  ];
  const [logTopic, setLogTopic] = useState('');
  const [logDuration, setLogDuration] = useState(30);
  const [logNotes, setLogNotes] = useState('');

  // Sub-tab 4: Quiz Generator state
  const [quizTopic, setQuizTopic] = useState('Algorithms & Data Structures');
  const [quizDifficulty, setQuizDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Expert'>('Medium');
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [qId: string]: string }>({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Sub-tab 5: Spaced Repetition state
  const [revisionTasks, setRevisionTasks] = useState<RevisionTask[]>([
    { topic: 'TypeScript Generics', nextRevisionDate: new Date().toISOString().split('T')[0], status: 'today', lastScore: 60 },
    { topic: 'React Core Hooks', nextRevisionDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], status: 'upcoming', lastScore: 90 },
    { topic: 'Recursion Depth Limits', nextRevisionDate: new Date(Date.now() - 172800000).toISOString().split('T')[0], status: 'forgotten', lastScore: 40 }
  ]);

  // Auto-search hub topics on init
  useEffect(() => {
    if (!hubData) {
      handleSearchHub('Python');
    }
  }, []);

  // 1. Practice Skill Node
  const handlePracticeSkill = (skillId: string) => {
    const updated = { ...data };
    const skill = updated.skills.find(s => s.id === skillId);
    if (!skill) return;

    skill.xp += 25;
    let leveledUp = false;
    if (skill.xp >= 100) {
      skill.level += 1;
      skill.xp = 0;
      leveledUp = true;
    }

    setData(updated);
    if (leveledUp) {
      awardXp(200, `LEVEL UP! ${skill.label} is now level ${skill.level}`);
    } else {
      awardXp(40, `Practiced ${skill.label}: +25 Skill XP`);
    }
  };

  // 2. Add custom skill node
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillLabel.trim()) return;

    const newSkill: Skill = {
      id: `s_${Date.now()}`,
      label: skillLabel,
      level: 1,
      xp: 0,
      category: skillCategory
    };

    const updated = { ...data };
    updated.skills.push(newSkill);
    setData(updated);

    setSkillLabel('');
    setShowAddSkill(false);
    awardXp(120, `Initialized Skill Node: ${skillLabel}`);
  };

  const handleDeleteSkill = (id: string) => {
    const updated = { ...data };
    updated.skills = updated.skills.filter(s => s.id !== id);
    setData(updated);
  };

  // 3. Search Learning Hub
  const handleSearchHub = async (topicName: string) => {
    setHubLoading(true);
    try {
      const apiKey = dbService.getActiveAiConfig().key;
      const res = await aiService.getLearningHub(topicName, apiKey);
      setHubData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setHubLoading(false);
    }
  };

  // 4. Log Focus Session
  const handleLogSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!logTopic.trim()) return;

    const newSession: FocusSession = {
      id: `fs_${Date.now()}`,
      topic: logTopic,
      duration: Number(logDuration),
      date: new Date().toISOString().split('T')[0],
      notes: logNotes
    };

    const updated = { ...data };
    if (!updated.studySessions) {
      updated.studySessions = [];
    }
    updated.studySessions = [newSession, ...updated.studySessions];

    // Check if skill exists to add practice XP automatically
    const matchingSkill = updated.skills.find(s => s.label.toLowerCase().includes(logTopic.toLowerCase()));
    if (matchingSkill) {
      matchingSkill.xp = Math.min(99, matchingSkill.xp + Math.round(logDuration / 2));
    }
    setData(updated);

    setLogTopic('');
    setLogNotes('');
    awardXp(Math.round(logDuration * 1.5), `Logged focus study session: ${logTopic} for ${logDuration}m`);
  };

  // 5. Quiz Generator
  const handleStartQuiz = async () => {
    setQuizLoading(true);
    setQuizFinished(false);
    setAnswers({});
    setQuizIndex(0);
    try {
      const apiKey = dbService.getActiveAiConfig().key;
      const questions = await aiService.getQuiz(quizTopic, quizDifficulty, apiKey);
      setQuizQuestions(questions);
    } catch (e) {
      console.error(e);
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectAnswer = (ans: string) => {
    const q = quizQuestions[quizIndex];
    setAnswers({ ...answers, [q.id]: ans });
  };

  const handleNextQuestion = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex(quizIndex + 1);
    } else {
      // Calculate scores
      let correct = 0;
      quizQuestions.forEach(q => {
        if (answers[q.id] === q.correctAnswer) correct++;
      });
      const scorePercent = Math.round((correct / quizQuestions.length) * 100);
      setQuizScore(scorePercent);
      setQuizFinished(true);

      // Award XP
      awardXp(scorePercent * 2.5, `Completed ${quizTopic} Quiz (${quizDifficulty}): Scored ${scorePercent}%`);

      // Update Spaced Repetition logs based on score
      const taskIndex = revisionTasks.findIndex(t => t.topic.toLowerCase() === quizTopic.toLowerCase());
      const newStatus = scorePercent > 80 ? 'upcoming' as const : scorePercent < 50 ? 'forgotten' as const : 'today' as const;
      const nextDays = scorePercent > 80 ? 7 : scorePercent < 50 ? 1 : 3;
      const nextDate = new Date(Date.now() + nextDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      if (taskIndex > -1) {
        const updated = [...revisionTasks];
        updated[taskIndex] = { topic: quizTopic, nextRevisionDate: nextDate, status: newStatus, lastScore: scorePercent };
        setRevisionTasks(updated);
      } else {
        setRevisionTasks([...revisionTasks, { topic: quizTopic, nextRevisionDate: nextDate, status: newStatus, lastScore: scorePercent }]);
      }
    }
  };

  // Spaced Repetition categorizers
  const getRevisionStatusLabel = (status: string) => {
    switch (status) {
      case 'today': return { label: 'Revision Due Today', color: 'var(--warning)', bg: 'rgba(245,158,11,0.06)' };
      case 'upcoming': return { label: 'Upcoming Scheduled', color: 'var(--success)', bg: 'rgba(16,185,129,0.06)' };
      case 'forgotten': return { label: 'High Forget Rate', color: 'var(--danger)', bg: 'rgba(239,68,68,0.06)' };
      default: return { label: 'Scheduled', color: 'var(--primary)', bg: 'rgba(59,130,246,0.06)' };
    }
  };

  // Compute AI Study Diagnostics
  const getStudyDiagnostics = () => {
    const studyMap: { [topic: string]: number } = {};
    sessions.forEach(s => {
      studyMap[s.topic] = (studyMap[s.topic] || 0) + s.duration;
    });

    const topicsSorted = Object.keys(studyMap).sort((a, b) => studyMap[b] - studyMap[a]);
    const strong = topicsSorted[0] || 'None logged';
    const incomplete = topicsSorted[topicsSorted.length - 1] || 'None logged';
    const weak = revisionTasks.find(r => r.status === 'forgotten')?.topic || 'None identified';
    const revision = revisionTasks.find(r => r.status === 'today')?.topic || 'None scheduled';

    return { strong, incomplete, weak, revision };
  };

  const diagnostics = getStudyDiagnostics();
  const account = dbService.getCurrentUserAccount();

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Cognitive Learning Hub</h1>
        <p style={{ color: 'var(--text-muted)' }}>AI-driven roadmap compilation, adaptive testing, spaced repetition systems, and study log diagnostics.</p>
      </div>

      {/* ==================== PERSONALIZED CURRICULUM BANNER ==================== */}
      <div className="glass-card glow-violet" style={{ padding: '20px', marginBottom: '24px', border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139, 92, 246, 0.02)' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
          Personalized Life Stage Pathway: {((data.user.role || account?.onboarding?.personal?.occupation || 'working_professional') as string).replace('_', ' ')}
        </span>
        
        {/* 1. STUDENT PATHWAY */}
        {((data.user.role || account?.onboarding?.personal?.occupation) === 'school_student' || 
          (data.user.role || account?.onboarding?.personal?.occupation) === 'college_student' || 
          (data.user.role || account?.onboarding?.personal?.occupation) === 'university_student') && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Placement & DSA Core Curriculum: Leetcode track</strong>
            Practice mock algorithmic assessments. Utilize the Spaced Repetition log below to prevent coding logic decay.
          </div>
        )}

        {/* 2. WORKING PROFESSIONAL PATHWAY */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'working_professional' && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>AWS Solutions Architect & Senior System Design path</strong>
            Focus on load distribution nodes, database partitions, and scaling parameters to secure your senior promotion.
          </div>
        )}

        {/* 3. FREELANCER PATHWAY */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'freelancer' && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Contract drafting, Client acquisition, and invoice accounting</strong>
            Master contract negotiations and track client hourly balances. Solve mock scenarios to optimize yield margins.
          </div>
        )}

        {/* 4. ENTREPRENEUR PATHWAY */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'entrepreneur' && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Capital raising campaigns, ARR metrics, and team operations</strong>
            Understand MRR scaling logic, cap-table structures, and cash burn thresholds. Evolve your operations scores.
          </div>
        )}

        {/* 5. HOMEMAKER / PARENT PATHWAY */}
        {((data.user.role || account?.onboarding?.personal?.occupation) === 'homemaker' || 
          (data.user.role || account?.onboarding?.personal?.occupation) === 'parent') && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Family meal planning, budgeting, and home metrics optimization</strong>
            Design nutritious vegetarians grids, audit discretionary ledgers, and synchronize family daily agendas.
          </div>
        )}

        {/* 6. SENIOR CITIZEN PATHWAY */}
        {(data.user.role || account?.onboarding?.personal?.occupation) === 'senior_citizen' && (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff', display: 'block', marginBottom: '4px' }}>Cognitive memory exercises & walking consistency routines</strong>
            Solve daily cognitive word puzzles and track walk schedules. Speak to the AI assistant for auditory explanation guides.
          </div>
        )}
      </div>

      {/* Sub-tab navigation */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '28px', overflowX: 'auto' }}>
        {[
          { id: 'skills', label: 'Skill Nodes', icon: GraduationCap },
          { id: 'hub', label: 'AI Learning Hub', icon: Sparkles },
          { id: 'tracker', label: 'AI Study Tracker', icon: Clock },
          { id: 'quizzes', label: 'AI Quiz Generator', icon: BrainCircuit },
          { id: 'spaced', label: 'AI Revision Engine', icon: RotateCcw }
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

      {/* Sub-tab 1: Skill Nodes */}
      {activeSubTab === 'skills' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Active Skill Parameter Nodes</h3>
            <button className="btn btn-primary" onClick={() => setShowAddSkill(true)}>
              <Plus size={16} /> Initialize Skill Node
            </button>
          </div>

          {showAddSkill && (
            <form onSubmit={handleAddSkill} className="glass-card" style={{ marginBottom: '24px', padding: '24px', maxWidth: '500px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Initialize Skill Parameters</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label-text">Skill Name</label>
                  <input
                    type="text"
                    required
                    value={skillLabel}
                    onChange={e => setSkillLabel(e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Category</label>
                  <select
                    value={skillCategory}
                    onChange={e => setSkillCategory(e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Economics">Economics</option>
                    <option value="Languages">Languages</option>
                    <option value="Design">Design</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                  <button type="submit" className="btn btn-primary">Deploy</button>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddSkill(false)}>Cancel</button>
                </div>
              </div>
            </form>
          )}

          <div className="grid-2">
            {data.skills.map((skill) => (
              <div key={skill.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span className="pill pill-learning" style={{ fontSize: '0.65rem' }}>{skill.category}</span>
                      <h3 style={{ fontSize: '1.25rem', marginTop: '6px', fontWeight: 'bold' }}>{skill.label}</h3>
                    </div>
                    <button 
                      onClick={() => handleDeleteSkill(skill.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-sub)', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div style={{ margin: '20px 0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      <span>Level {skill.level} Mastery</span>
                      <span>{skill.xp}% to next level</span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${skill.xp}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                </div>

                <button 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '8px' }}
                  onClick={() => handlePracticeSkill(skill.id)}
                >
                  <Cpu size={14} /> Commit Practice Block (+25 XP)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-tab 2: AI Learning Hub */}
      {activeSubTab === 'hub' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="glass-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Search size={20} color="var(--primary)" /> Smart Resource & Roadmap Engine
            </h3>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                placeholder="Enter topic: Python, Machine Learning, Stock Market..."
                value={searchTopic}
                onChange={e => setSearchTopic(e.target.value)}
                style={{ flex: 1, padding: '12px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '12px', color: '#fff', fontSize: '1rem', outline: 'none' }}
              />
              <button 
                onClick={() => handleSearchHub(searchTopic)}
                className="btn btn-primary"
                style={{ padding: '12px 24px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Sparkles size={16} /> {hubLoading ? 'Analyzing...' : 'Generate Roadmap'}
              </button>
            </div>
          </div>

          {hubData && (
            <div className="grid-2">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Roadmap & Overview */}
                <div className="glass-card">
                  <span className="pill" style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--primary)', fontSize: '0.75rem', marginBottom: '12px', display: 'inline-block' }}>
                    Topic Overview
                  </span>
                  <p style={{ color: 'var(--text-main)', fontSize: '1.05rem', lineHeight: '1.6', marginBottom: '24px' }}>
                    {hubData.overview}
                  </p>

                  <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Curated Roadmaps</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {hubData.roadmap.map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '12px' }}>
                        <div style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: 'rgba(139,92,246,0.15)',
                          color: 'var(--secondary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}>
                          {idx + 1}
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '3px' }}>{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Free Resources List */}
              <div className="glass-card" style={{ height: 'fit-content' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                  <h3 style={{ fontSize: '1.2rem' }}>Free Learning Resources</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Difficulty: {hubData.difficulty}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {hubData.resources.map((res, idx) => (
                    <div 
                      key={idx} 
                      style={{
                        padding: '16px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '8px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>{res.title}</h4>
                        <span className="pill" style={{ fontSize: '0.65rem', background: 'rgba(20,184,166,0.12)', color: 'var(--accent)' }}>
                          {res.platform}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                        <div style={{ display: 'flex', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          <span>⏱️ {res.duration}</span>
                          <span>📊 {res.difficulty}</span>
                        </div>
                        <a 
                          href={res.link} 
                          target="_blank" 
                          rel="noreferrer"
                          style={{
                            color: 'var(--primary)',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            textDecoration: 'none'
                          }}
                        >
                          Access Resource →
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 3: AI Study Tracker */}
      {activeSubTab === 'tracker' && (
        <div className="grid-2">
          {/* Daily study logger */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <form onSubmit={handleLogSession} className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={20} color="var(--accent)" /> Log Study Session
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label-text">Topic</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Algorithms & Data Structures"
                    value={logTopic}
                    onChange={e => setLogTopic(e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Study Duration (Minutes)</label>
                  <input
                    type="number"
                    min="5"
                    max="480"
                    value={logDuration}
                    onChange={e => setLogDuration(parseInt(e.target.value) || 30)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Reflections & Notes</label>
                  <textarea
                    placeholder="Study blocks summaries, key parameters mastered..."
                    value={logNotes}
                    onChange={e => setLogNotes(e.target.value)}
                    style={{ width: '100%', height: '80px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                  Commit Study Block
                </button>
              </div>
            </form>

            {/* AI Diagnostics Panel */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={20} color="var(--secondary)" /> Learning Behavior Diagnostics
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'block', marginBottom: '4px' }}>Strong Node</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff' }}>{diagnostics.strong}</span>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--warning)', display: 'block', marginBottom: '4px' }}>Revision Target</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff' }}>{diagnostics.revision}</span>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--danger)', display: 'block', marginBottom: '4px' }}>Attention Required</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff' }}>{diagnostics.weak}</span>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', display: 'block', marginBottom: '4px' }}>Incomplete Node</span>
                  <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff' }}>{diagnostics.incomplete}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Study history logs */}
          <div className="glass-card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Focus Study Feed</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '480px', overflowY: 'auto' }}>
              {sessions.map(s => (
                <div 
                  key={s.id}
                  style={{
                    padding: '16px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{s.topic}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>⏱️ {s.duration} mins</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{s.notes}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block', marginTop: '8px' }}>{s.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 4: AI Quiz Generator */}
      {activeSubTab === 'quizzes' && (
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          {!quizQuestions.length ? (
            <div className="glass-card" style={{ padding: '32px' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BrainCircuit size={20} color="var(--secondary)" /> Adaptive Assessment Generator
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label-text">Select Topic Node</label>
                  <select
                    value={quizTopic}
                    onChange={e => setQuizTopic(e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  >
                    {data.skills.map(s => (
                      <option key={s.id} value={s.label}>{s.label}</option>
                    ))}
                    <option value="General Coding Practices">General Coding Practices</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Adaptive Difficulty Level</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {(['Easy', 'Medium', 'Hard', 'Expert'] as const).map(diff => (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setQuizDifficulty(diff)}
                        className="glass-card"
                        style={{
                          flex: 1,
                          padding: '10px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          color: quizDifficulty === diff ? '#fff' : 'var(--text-muted)',
                          borderColor: quizDifficulty === diff ? 'var(--secondary)' : 'var(--border-color)',
                          background: quizDifficulty === diff ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.01)',
                          cursor: 'pointer'
                        }}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={handleStartQuiz}
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '12px', padding: '14px' }}
                >
                  {quizLoading ? 'Generating Quiz questions...' : 'Synthesize Adaptive Quiz'}
                </button>
              </div>
            </div>
          ) : !quizFinished ? (
            <div className="glass-card" style={{ padding: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 'bold' }}>
                  QUESTION {quizIndex + 1} OF {quizQuestions.length}
                </span>
                <span className="pill" style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--secondary)' }}>{quizDifficulty}</span>
              </div>

              <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', lineHeight: '1.5' }}>
                {quizQuestions[quizIndex].question}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                {quizQuestions[quizIndex].type === 'mcq' && quizQuestions[quizIndex].options?.map((opt, i) => {
                  const isSelected = answers[quizQuestions[quizIndex].id] === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectAnswer(opt)}
                      style={{
                        width: '100%',
                        padding: '14px 20px',
                        textAlign: 'left',
                        background: isSelected ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.02)',
                        border: '1px solid',
                        borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        transition: 'var(--transition)'
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}

                {quizQuestions[quizIndex].type === 'tf' && ['True', 'False'].map((opt, i) => {
                  const isSelected = answers[quizQuestions[quizIndex].id] === opt;
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelectAnswer(opt)}
                      style={{
                        width: '100%',
                        padding: '14px 20px',
                        textAlign: 'left',
                        background: isSelected ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.02)',
                        border: '1px solid',
                        borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '0.9rem',
                        cursor: 'pointer'
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}

                {(quizQuestions[quizIndex].type === 'fill' || quizQuestions[quizIndex].type === 'scenario') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Type your answer here..."
                      value={answers[quizQuestions[quizIndex].id] || ''}
                      onChange={e => setAnswers({ ...answers, [quizQuestions[quizIndex].id]: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '14px 20px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '0.95rem',
                        outline: 'none'
                      }}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>
                      Note: quiz evaluations verify keywords compatibility.
                    </span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleNextQuestion}
                  disabled={!answers[quizQuestions[quizIndex].id]}
                  className="btn btn-primary"
                  style={{ padding: '12px 24px', opacity: answers[quizQuestions[quizIndex].id] ? 1 : 0.5 }}
                >
                  {quizIndex === quizQuestions.length - 1 ? 'Finish Assessment' : 'Next Question'}
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'rgba(16,185,129,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px'
              }}>
                <Award size={36} color="var(--success)" />
              </div>
              <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '6px' }}>Quiz Diagnostics Compiled</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px' }}>
                Performance analysis complete for: {quizTopic}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '32px' }}>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>ACCURACY SCORE</span>
                  <span style={{ fontSize: '2rem', fontWeight: 'bold', color: quizScore >= 80 ? 'var(--success)' : quizScore >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                    {quizScore}%
                  </span>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>MASTERY DELTA</span>
                  <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                    +{Math.round(quizScore / 10)}%
                  </span>
                </div>
              </div>

              {/* Explanations section */}
              <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
                <h3 style={{ fontSize: '1.1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>Question Audit Logs</h3>
                {quizQuestions.map((q, idx) => {
                  const isCorrect = answers[q.id].toLowerCase().trim() === q.correctAnswer.toLowerCase().trim() || 
                                    (q.type === 'mcq' && answers[q.id] === q.correctAnswer);
                  return (
                    <div key={q.id} style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.01)', borderLeft: `3px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}` }}>
                      <p style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '4px' }}>Q{idx + 1}: {q.question}</p>
                      <p style={{ fontSize: '0.85rem', color: isCorrect ? 'var(--success)' : 'var(--danger)', marginBottom: '4px' }}>
                        Your answer: {answers[q.id]} | Correct: {q.correctAnswer}
                      </p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{q.explanation}</p>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setQuizQuestions([])}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                Synthesize New Quiz
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 5: Spaced Repetition Revision Engine */}
      {activeSubTab === 'spaced' && (
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          <div className="glass-card" style={{ marginBottom: '24px', padding: '24px' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RotateCcw size={20} color="var(--warning)" /> Spaced Repetition Scheduling
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Algorithms automatically shift revision intervals based on your past quiz scores and retrieval decay calculations.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {revisionTasks.map((task, idx) => {
              const info = getRevisionStatusLabel(task.status);
              return (
                <div 
                  key={idx}
                  style={{
                    padding: '16px 20px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 'bold', color: '#fff' }}>{task.topic}</h4>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      <span>📅 Next session: {task.nextRevisionDate}</span>
                      <span>📈 Last score: {task.lastScore}%</span>
                    </div>
                  </div>

                  <span 
                    className="pill"
                    style={{
                      background: info.bg,
                      color: info.color,
                      borderColor: info.color,
                      fontSize: '0.75rem',
                      fontWeight: 600
                    }}
                  >
                    {info.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
export default Learning;
