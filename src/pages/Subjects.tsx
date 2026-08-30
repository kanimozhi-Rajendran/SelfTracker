import React, { useState } from 'react';
import { 
  BookOpen, 
  Plus, 
  Clock, 
  Video, 
  HelpCircle, 
  CheckCircle2, 
  Flame, 
  X, 
  Sparkles, 
  Award, 
  Trash2, 
  ExternalLink,
  KeyRound,
  History,
  Check,
  AlertCircle
} from 'lucide-react';
import type { LifeOSData, Habit, RoutineTask, SubjectStudyGuide, TestResult } from '../db/db';
import { dbService } from '../db/dbService';
import { aiService } from '../services/aiService';
import type { QuizQuestion } from '../services/aiService';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface SubjectsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (amount: number, reason: string) => void;
  lang: Language;
  setActiveTab: (tab: string) => void;
}

export const Subjects: React.FC<SubjectsProps> = ({
  data,
  setData,
  awardXp,
  lang,
  setActiveTab
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const aiConfig = dbService.getActiveAiConfig();
  const hasAiKey = Boolean(aiConfig.key);

  // Subjects derived from habits where type === 'subject'
  const subjects: Habit[] = (data.habits || []).filter(h => h.type === 'subject');

  // Add Subject Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [subjectName, setSubjectName] = useState('');
  const [scheduledTime, setScheduledTime] = useState('09:30 AM');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [isAdding, setIsAdding] = useState(false);

  // Study Guide Drawer/Modal State
  const [activeGuideSubject, setActiveGuideSubject] = useState<Habit | null>(null);
  const [loadingGuide, setLoadingGuide] = useState(false);

  // Quiz Modal State
  const [activeQuizSubject, setActiveQuizSubject] = useState<Habit | null>(null);
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  // Helper to generate a verified working YouTube search URL
  const getYouTubeSearchUrl = (subject: string): string => {
    const query = encodeURIComponent(`${subject.trim()} tutorial`);
    return `https://www.youtube.com/results?search_query=${query}`;
  };

  // 1. Create New Subject
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = subjectName.trim();
    if (!cleanName) return;

    setIsAdding(true);
    const subjectId = `subj_${Date.now()}`;

    // New subject habit
    const newSubjectHabit: Habit = {
      id: subjectId,
      label: cleanName,
      category: 'learning',
      frequency: 'daily',
      streak: 0,
      bestStreak: 0,
      history: [],
      riskLevel: 'low',
      time: scheduledTime,
      duration: durationMinutes,
      reminderEnabled: true,
      type: 'subject',
      testHistory: []
    };

    // Linked routine task for today
    const newRoutineTask: RoutineTask = {
      id: `task_${subjectId}`,
      label: `Study: ${cleanName}`,
      title: `Study: ${cleanName}`,
      time: scheduledTime,
      category: 'learning',
      duration: durationMinutes,
      priority: 'high',
      completed: false,
      status: 'todo',
      skipped: false,
      mandatory: true,
      reminderEnabled: true,
      linkedHabitId: subjectId,
      dueDate: todayStr,
      type: 'subject',
      labels: ['subject', 'study'],
      subtasks: [],
      xpReward: 40
    };

    const updated = { ...data };
    updated.habits = [...(updated.habits || []), newSubjectHabit];
    if (!updated.dailyRoutines) updated.dailyRoutines = {};
    if (!updated.dailyRoutines[todayStr]) {
      updated.dailyRoutines[todayStr] = {
        date: todayStr,
        tasks: [],
        overallStatus: 'normal'
      };
    }
    updated.dailyRoutines[todayStr].tasks = [
      ...(updated.dailyRoutines[todayStr].tasks || []),
      newRoutineTask
    ];

    setData(updated);
    awardXp(30, `Added academic subject: ${cleanName}`);
    setShowAddModal(false);
    setSubjectName('');
    setIsAdding(false);

    // Asynchronously generate initial study guide in background
    try {
      const guide = await aiService.generateStudyGuide(cleanName, aiConfig);
      const withGuide = { ...updated };
      const targetHabit = withGuide.habits.find(h => h.id === subjectId);
      if (targetHabit) {
        targetHabit.studyGuide = guide;
        setData(withGuide);
      }
    } catch (err) {
      console.warn("Could not pre-generate study guide:", err);
    }
  };

  // 2. Open / Regenerate Study Guide
  const handleOpenStudyGuide = async (subject: Habit) => {
    setActiveGuideSubject(subject);
    if (!subject.studyGuide) {
      setLoadingGuide(true);
      try {
        const guide = await aiService.generateStudyGuide(subject.label, aiConfig);
        const updated = { ...data };
        const h = updated.habits.find(item => item.id === subject.id);
        if (h) {
          h.studyGuide = guide;
          setData(updated);
          setActiveGuideSubject(h);
        }
      } catch (err) {
        console.error("Error generating guide:", err);
      } finally {
        setLoadingGuide(false);
      }
    }
  };

  // 3. Start AI Quiz
  const handleStartQuiz = async (subject: Habit, count: number) => {
    setActiveQuizSubject(subject);
    setQuestionCount(count);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setQuizScore(0);
    setIsQuizComplete(false);
    setQuizError(null);

    if (!hasAiKey) {
      // Prompt user to add API key in Settings as required
      setQuizError('NO_API_KEY');
      return;
    }

    setLoadingQuiz(true);
    try {
      const questions = await aiService.generateSubjectQuiz(subject.label, count, aiConfig);
      setQuizQuestions(questions);
    } catch (err: any) {
      console.error("Quiz generation failed:", err);
      const msg = err?.message || '';
      if (msg.includes('RATE_LIMIT') || msg.includes('429')) {
        setQuizError('RATE_LIMIT');
      } else if (msg.includes('AUTH_ERROR') || msg.includes('400') || msg.includes('403')) {
        setQuizError('INVALID_KEY');
      } else {
        setQuizError('FAILED_GENERATION');
      }
    } finally {
      setLoadingQuiz(false);
    }
  };

  // 4. Handle Option Select in Quiz
  const handleSelectOption = (option: string) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(option);
    setIsAnswerSubmitted(true);

    const currentQ = quizQuestions[currentQuestionIdx];
    const isCorrect = option.trim().toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();

    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      awardXp(15, `Correct quiz answer for ${activeQuizSubject?.label || 'subject'}`);
    }
  };

  // 5. Next Question / Complete Quiz
  const handleNextQuestion = () => {
    if (currentQuestionIdx + 1 < quizQuestions.length) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswerSubmitted(false);
    } else {
      // Finish Quiz & Record Result
      setIsQuizComplete(true);
      if (activeQuizSubject) {
        const finalScore = quizScore;
        const total = quizQuestions.length;
        const percentage = Math.round((finalScore / total) * 100);

        const newResult: TestResult = {
          id: `test_${Date.now()}`,
          date: todayStr,
          score: finalScore,
          total,
          percentage
        };

        const updated = { ...data };
        const targetHabit = updated.habits.find(h => h.id === activeQuizSubject.id);
        if (targetHabit) {
          targetHabit.testHistory = [newResult, ...(targetHabit.testHistory || [])];
          setData(updated);
          setActiveQuizSubject({ ...targetHabit });
        }

        awardXp(50, `Completed ${activeQuizSubject.label} quiz: ${percentage}%`);
      }
    }
  };

  // 6. Toggle Studied Today
  const handleToggleStudiedToday = (subject: Habit) => {
    const updated = { ...data };
    const h = updated.habits.find(item => item.id === subject.id);
    if (!h) return;

    const isDone = h.history.includes(todayStr);
    if (isDone) {
      h.history = h.history.filter(d => d !== todayStr);
      h.streak = Math.max(0, h.streak - 1);
    } else {
      h.history.push(todayStr);
      h.streak = (h.streak || 0) + 1;
      h.bestStreak = Math.max(h.bestStreak || 0, h.streak);
      awardXp(40, `Studied ${subject.label} today`);
    }

    // Also update linked routine task
    const routine = updated.dailyRoutines?.[todayStr];
    if (routine && routine.tasks) {
      const tsk = routine.tasks.find(t => t.linkedHabitId === subject.id || t.id === `task_${subject.id}`);
      if (tsk) {
        tsk.completed = !isDone;
        tsk.status = !isDone ? 'done' : 'todo';
      }
    }

    setData(updated);
  };

  // 7. Delete Subject
  const handleDeleteSubject = (subjectId: string, subjectNameStr: string) => {
    if (!confirm(`Are you sure you want to remove "${subjectNameStr}"?`)) return;

    const updated = { ...data };
    updated.habits = (updated.habits || []).filter(h => h.id !== subjectId);

    // Remove from all daily routines
    if (updated.dailyRoutines) {
      const allRoutines = updated.dailyRoutines;
      Object.keys(allRoutines).forEach(dateKey => {
        const routine = allRoutines[dateKey];
        if (routine && routine.tasks) {
          routine.tasks = routine.tasks.filter(t => t.linkedHabitId !== subjectId && t.id !== `task_${subjectId}`);
        }
      });
    }

    setData(updated);
  };

  return (
    <div className="subjects-page" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '28px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.8rem' }}>🎓</span>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
              {t('subjects.page_title', lang)}
            </h1>
          </div>
          <p style={{ margin: '6px 0 0 0', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            {t('subjects.page_sub', lang)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
            color: '#fff',
            border: 'none',
            padding: '12px 22px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(139, 92, 246, 0.35)',
            transition: 'transform 0.15s ease'
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          <Plus size={18} />
          <span>{t('subjects.add_subject_btn', lang)}</span>
        </button>
      </div>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px dashed rgba(255, 255, 255, 0.15)',
          borderRadius: '16px',
          padding: '48px 24px',
          textAlign: 'center',
          color: 'var(--text-muted)'
        }}>
          <BookOpen size={48} style={{ color: '#8b5cf6', marginBottom: '14px', opacity: 0.8 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '8px' }}>
            {t('subjects.no_subjects', lang)}
          </h3>
          <p style={{ maxWidth: '500px', margin: '0 auto 20px auto', fontSize: '0.9rem' }}>
            Type any subject name (e.g. Organic Chemistry, Trigonometry, World History Chapter 4, Tamil Grammar) to activate personalized AI study guides, YouTube video search, and adaptive quizzes.
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            style={{
              background: '#8b5cf6',
              color: '#fff',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '10px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            + {t('subjects.add_subject_btn', lang)}
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: '20px'
        }}>
          {subjects.map(subject => {
            const isStudiedToday = subject.history.includes(todayStr);
            const youtubeUrl = getYouTubeSearchUrl(subject.label);
            const historyCount = subject.testHistory?.length || 0;
            const latestTest = subject.testHistory?.[0];

            return (
              <div
                key={subject.id}
                style={{
                  background: 'rgba(20, 24, 39, 0.75)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '20px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  backdropFilter: 'blur(12px)'
                }}
              >
                {/* Card Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      color: 'var(--text-main)',
                      margin: '0 0 6px 0',
                      wordBreak: 'break-word'
                    }}>
                      {subject.label}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        padding: '4px 8px',
                        borderRadius: '6px'
                      }}>
                        <Clock size={12} />
                        {subject.time || '09:30 AM'} ({subject.duration || 45}m)
                      </span>
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.8rem',
                        color: '#f59e0b',
                        background: 'rgba(245, 158, 11, 0.1)',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontWeight: 600
                      }}>
                        <Flame size={12} />
                        {subject.streak || 0}d streak
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteSubject(subject.id, subject.label)}
                    title={t('subjects.delete_subject', lang)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '4px',
                      borderRadius: '6px'
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                {/* Study Checklist / Completion Button */}
                <button
                  type="button"
                  onClick={() => handleToggleStudiedToday(subject)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: isStudiedToday ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.12)',
                    background: isStudiedToday ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    color: isStudiedToday ? '#10b981' : 'var(--text-main)',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>{isStudiedToday ? t('subjects.studied_today', lang) : t('subjects.mark_studied', lang)}</span>
                </button>

                {/* Action Buttons: Study Guide, YouTube, Test Me */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => handleOpenStudyGuide(subject)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      background: 'rgba(139, 92, 246, 0.12)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      color: '#a78bfa',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <Sparkles size={14} />
                    <span>{t('subjects.study_guide_btn', lang)}</span>
                  </button>

                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      background: 'rgba(239, 68, 68, 0.12)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#f87171',
                      padding: '9px 12px',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <Video size={14} />
                    <span>{t('subjects.youtube_btn', lang)}</span>
                  </a>
                </div>

                {/* Primary Action: Test Me */}
                <button
                  type="button"
                  onClick={() => handleStartQuiz(subject, 5)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                    color: '#fff',
                    border: 'none',
                    padding: '11px',
                    borderRadius: '10px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(59, 130, 246, 0.25)'
                  }}
                >
                  <HelpCircle size={16} />
                  <span>{t('subjects.test_me_btn', lang)} (5 Questions)</span>
                </button>

                {/* Test History Preview */}
                <div style={{
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  paddingTop: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <History size={14} />
                    <span>{t('subjects.test_history_title', lang)}:</span>
                    <strong style={{ color: 'var(--text-main)' }}>{historyCount} {historyCount === 1 ? 'test' : 'tests'}</strong>
                  </div>
                  {latestTest && (
                    <span style={{
                      fontWeight: 700,
                      color: latestTest.percentage >= 80 ? '#10b981' : latestTest.percentage >= 60 ? '#f59e0b' : '#ef4444'
                    }}>
                      Latest: {latestTest.score}/{latestTest.total} ({latestTest.percentage}%)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== 1. ADD SUBJECT MODAL ==================== */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            background: '#151926',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '460px',
            padding: '24px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                {t('subjects.add_subject_title', lang)}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubject}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  {t('subjects.name_label', lang)}
                </label>
                <input
                  type="text"
                  required
                  value={subjectName}
                  onChange={e => setSubjectName(e.target.value)}
                  placeholder={t('subjects.name_placeholder', lang)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    color: '#fff',
                    fontSize: '0.95rem',
                    outline: 'none',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                    {t('subjects.time_label', lang)}
                  </label>
                  <input
                    type="text"
                    value={scheduledTime}
                    onChange={e => setScheduledTime(e.target.value)}
                    placeholder="e.g. 09:30 AM"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#fff',
                      fontSize: '0.9rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
                    {t('subjects.duration_label', lang)}
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="240"
                    value={durationMinutes}
                    onChange={e => setDurationMinutes(parseInt(e.target.value) || 45)}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                      color: '#fff',
                      fontSize: '0.9rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    border: 'none',
                    color: 'var(--text-main)',
                    padding: '10px 18px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {t('common.cancel', lang)}
                </button>
                <button
                  type="submit"
                  disabled={isAdding}
                  style={{
                    background: '#8b5cf6',
                    border: 'none',
                    color: '#fff',
                    padding: '10px 22px',
                    borderRadius: '8px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {isAdding ? t('common.loading', lang) : t('subjects.submit_add', lang)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== 2. AI STUDY GUIDE MODAL ==================== */}
      {activeGuideSubject && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            background: '#151926',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '620px',
            maxHeight: '85vh',
            overflowY: 'auto',
            padding: '28px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={20} color="#a78bfa" />
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {activeGuideSubject.label} — {t('subjects.study_guide_title', lang)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuideSubject(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {loadingGuide ? (
              <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ display: 'inline-block', width: '32px', height: '32px', border: '3px solid #8b5cf6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '14px', fontSize: '0.95rem' }}>{t('subjects.generating_guide', lang)}</p>
              </div>
            ) : (
              <div>
                {/* Summary Box */}
                <div style={{
                  background: 'rgba(139, 92, 246, 0.08)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '20px',
                  fontSize: '0.95rem',
                  lineHeight: '1.6',
                  color: 'var(--text-main)'
                }}>
                  {activeGuideSubject.studyGuide?.summary}
                </div>

                {/* Key Concepts to Master */}
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#a78bfa', marginBottom: '10px' }}>
                    📖 {t('subjects.key_concepts', lang)}
                  </h3>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-main)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                    {activeGuideSubject.studyGuide?.keyConcepts.map((concept, idx) => (
                      <li key={idx} style={{ marginBottom: '6px' }}>{concept}</li>
                    ))}
                  </ul>
                </div>

                {/* High-Yield Study Tips */}
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#38bdf8', marginBottom: '10px' }}>
                    💡 {t('subjects.exam_tips', lang)}
                  </h3>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-main)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                    {activeGuideSubject.studyGuide?.studyTips.map((tip, idx) => (
                      <li key={idx} style={{ marginBottom: '6px' }}>{tip}</li>
                    ))}
                  </ul>
                </div>

                {/* Footer Controls */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
                  <a
                    href={getYouTubeSearchUrl(activeGuideSubject.label)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: '#f87171',
                      textDecoration: 'none',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}
                  >
                    <Video size={16} />
                    <span>{t('subjects.youtube_btn', lang)}</span>
                    <ExternalLink size={12} />
                  </a>

                  <button
                    type="button"
                    onClick={() => setActiveGuideSubject(null)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: 'none',
                      color: '#fff',
                      padding: '8px 18px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.close', lang)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== 3. AI QUIZ MODAL ==================== */}
      {activeQuizSubject && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '16px'
        }}>
          <div style={{
            background: '#151926',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '650px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '28px',
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.6)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HelpCircle size={22} color="#3b82f6" />
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                  {activeQuizSubject.label} — {t('subjects.test_modal_title', lang)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuizSubject(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* A. NO API KEY CONFIGURED ERROR STATE */}
            {quizError === 'NO_API_KEY' && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center'
              }}>
                <KeyRound size={40} color="#f87171" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f87171', margin: '0 0 8px 0' }}>
                  {t('subjects.api_key_required_title', lang)}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', margin: '0 0 20px 0' }}>
                  {t('subjects.api_key_required_desc', lang)}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveQuizSubject(null)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      color: 'var(--text-main)',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('common.cancel', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveQuizSubject(null);
                      setActiveTab('settings');
                    }}
                    style={{
                      background: '#8b5cf6',
                      color: '#fff',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.go_to_settings', lang)}
                  </button>
                </div>
              </div>
            )}

            {/* A2. RATE LIMIT ERROR STATE */}
            {quizError === 'RATE_LIMIT' && (
              <div style={{
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center'
              }}>
                <Clock size={40} color="#f59e0b" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f59e0b', margin: '0 0 8px 0' }}>
                  {t('subjects.rate_limit_title', lang)}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', margin: '0 0 20px 0' }}>
                  {t('subjects.rate_limit_desc', lang)}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveQuizSubject(null)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      color: 'var(--text-main)',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.close', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => activeQuizSubject && handleStartQuiz(activeQuizSubject, questionCount)}
                    style={{
                      background: '#f59e0b',
                      color: '#000',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.try_again_btn', lang)}
                  </button>
                </div>
              </div>
            )}

            {/* A3. INVALID KEY OR GENERAL FAILURE */}
            {(quizError === 'INVALID_KEY' || quizError === 'FAILED_GENERATION') && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center'
              }}>
                <AlertCircle size={40} color="#f87171" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f87171', margin: '0 0 8px 0' }}>
                  {quizError === 'INVALID_KEY' ? t('subjects.invalid_key_title', lang) : t('subjects.quiz_error_title', lang)}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', margin: '0 0 20px 0' }}>
                  {quizError === 'INVALID_KEY' ? t('subjects.invalid_key_desc', lang) : t('subjects.quiz_error_desc', lang)}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveQuizSubject(null)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      color: 'var(--text-main)',
                      border: 'none',
                      padding: '10px 18px',
                      borderRadius: '8px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.close', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveQuizSubject(null);
                      setActiveTab('settings');
                    }}
                    style={{
                      background: '#8b5cf6',
                      color: '#fff',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.go_to_settings', lang)}
                  </button>
                </div>
              </div>
            )}

            {/* B. LOADING QUIZ GENERATION */}
            {loadingQuiz && (
              <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div style={{ display: 'inline-block', width: '36px', height: '36px', border: '3px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <p style={{ marginTop: '16px', fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  {t('subjects.generating_quiz', lang)}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Creating fresh multiple-choice exam questions specifically for {activeQuizSubject.label}...
                </p>
              </div>
            )}

            {/* C. QUIZ IN PROGRESS */}
            {!loadingQuiz && quizQuestions.length > 0 && !isQuizComplete && (
              <div>
                {/* Progress Bar */}
                <div style={{ marginBottom: '18px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                    <span>
                      {t('subjects.question_progress', lang)
                        .replace('{current}', String(currentQuestionIdx + 1))
                        .replace('{total}', String(quizQuestions.length))}
                    </span>
                    <span>Score: {quizScore} / {quizQuestions.length}</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${((currentQuestionIdx + 1) / quizQuestions.length) * 100}%`,
                      height: '100%',
                      background: '#3b82f6',
                      transition: 'width 0.2s ease'
                    }} />
                  </div>
                </div>

                {/* Question Box */}
                {(() => {
                  const q = quizQuestions[currentQuestionIdx];
                  return (
                    <div>
                      <h3 style={{
                        fontSize: '1.15rem',
                        fontWeight: 700,
                        color: 'var(--text-main)',
                        lineHeight: '1.5',
                        marginBottom: '20px'
                      }}>
                        {q.question}
                      </h3>

                      {/* Options */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                        {(q.options || []).map((opt, oIdx) => {
                          const isSelected = selectedOption === opt;
                          const isCorrect = opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

                          let borderStyle = '1px solid rgba(255, 255, 255, 0.12)';
                          let bgStyle = 'rgba(255, 255, 255, 0.04)';
                          let colorStyle = 'var(--text-main)';

                          if (isAnswerSubmitted) {
                            if (isCorrect) {
                              borderStyle = '1px solid #10b981';
                              bgStyle = 'rgba(16, 185, 129, 0.15)';
                              colorStyle = '#10b981';
                            } else if (isSelected) {
                              borderStyle = '1px solid #ef4444';
                              bgStyle = 'rgba(239, 68, 68, 0.15)';
                              colorStyle = '#ef4444';
                            }
                          } else if (isSelected) {
                            borderStyle = '1px solid #3b82f6';
                            bgStyle = 'rgba(59, 130, 246, 0.15)';
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleSelectOption(opt)}
                              disabled={isAnswerSubmitted}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '14px 16px',
                                borderRadius: '10px',
                                border: borderStyle,
                                background: bgStyle,
                                color: colorStyle,
                                textAlign: 'left',
                                fontSize: '0.95rem',
                                fontWeight: 500,
                                cursor: isAnswerSubmitted ? 'default' : 'pointer',
                                transition: 'all 0.15s ease'
                              }}
                            >
                              <span style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: isAnswerSubmitted && isCorrect ? '#10b981' : isAnswerSubmitted && isSelected ? '#ef4444' : 'rgba(255, 255, 255, 0.1)',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                flexShrink: 0
                              }}>
                                {String.fromCharCode(65 + oIdx)}
                              </span>
                              <span style={{ flex: 1 }}>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation Callout */}
                      {isAnswerSubmitted && (
                        <div style={{
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                          borderRadius: '10px',
                          padding: '14px 16px',
                          marginBottom: '20px',
                          fontSize: '0.9rem',
                          lineHeight: '1.5'
                        }}>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontWeight: 700,
                            marginBottom: '4px',
                            color: selectedOption?.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ? '#10b981' : '#f87171'
                          }}>
                            {selectedOption?.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase() ? (
                              <>
                                <Check size={16} />
                                <span>{t('subjects.correct', lang)}</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle size={16} />
                                <span>{t('subjects.incorrect', lang)} (Correct: {q.correctAnswer})</span>
                              </>
                            )}
                          </div>
                          <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                            <strong>{t('subjects.explanation', lang)}:</strong> {q.explanation}
                          </p>
                        </div>
                      )}

                      {/* Next / Finish Button */}
                      {isAnswerSubmitted && (
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={handleNextQuestion}
                            style={{
                              background: '#3b82f6',
                              color: '#fff',
                              border: 'none',
                              padding: '12px 24px',
                              borderRadius: '10px',
                              fontWeight: 700,
                              fontSize: '0.95rem',
                              cursor: 'pointer'
                            }}
                          >
                            {currentQuestionIdx + 1 === quizQuestions.length
                              ? t('subjects.finish_quiz', lang)
                              : t('subjects.next_question', lang)}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* D. QUIZ COMPLETE SCORECARD */}
            {isQuizComplete && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <Award size={54} color="#f59e0b" style={{ marginBottom: '12px' }} />
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 6px 0' }}>
                  {t('subjects.quiz_complete', lang)}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px' }}>
                  Subject: <strong style={{ color: 'var(--text-main)' }}>{activeQuizSubject.label}</strong>
                </p>

                {/* Score Pill */}
                <div style={{
                  display: 'inline-block',
                  background: 'rgba(245, 158, 11, 0.12)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  padding: '14px 32px',
                  borderRadius: '14px',
                  marginBottom: '24px'
                }}>
                  <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#f59e0b' }}>
                    {quizScore} / {quizQuestions.length}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {Math.round((quizScore / quizQuestions.length) * 100)}% Accuracy
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => handleStartQuiz(activeQuizSubject, questionCount)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      color: 'var(--text-main)',
                      border: 'none',
                      padding: '11px 22px',
                      borderRadius: '10px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.test_again', lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveQuizSubject(null)}
                    style={{
                      background: '#3b82f6',
                      color: '#fff',
                      border: 'none',
                      padding: '11px 26px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {t('subjects.close', lang)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
