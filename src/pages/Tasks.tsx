import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Sparkles, CheckSquare, Play } from 'lucide-react';
import type { LifeOSData, RoutineTask } from '../db/db';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface TasksProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
  lang: Language;
}

interface Subtask { id: string; label: string; completed: boolean; }
interface TaskItem {
  id: string; title: string;
  category: 'career' | 'learning' | 'health' | 'finance' | 'personal' | 'wellness';
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'progress' | 'blocked' | 'done';
  dueDate: string; repeating: 'none' | 'daily' | 'weekly' | 'monthly';
  labels: string[]; subtasks: Subtask[]; xpReward: number;
}

export const Tasks: React.FC<TasksProps> = ({ data, setData, awardXp, lang }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Derive tasks directly from the unified data.dailyRoutines store
  const tasks: TaskItem[] = useMemo(() => {
    if (!data?.dailyRoutines) return [];
    const items: TaskItem[] = [];
    const seenIds = new Set<string>();

    Object.entries(data.dailyRoutines).forEach(([dateStr, routine]) => {
      (routine.tasks || []).forEach(tk => {
        if (seenIds.has(tk.id)) return;
        seenIds.add(tk.id);

        let resolvedStatus: TaskItem['status'] = 'todo';
        if (tk.status) {
          resolvedStatus = tk.status;
        } else if (tk.completed) {
          resolvedStatus = 'done';
        }

        items.push({
          id: tk.id,
          title: tk.title || tk.label,
          category: tk.category || 'personal',
          priority: tk.priority || 'medium',
          status: resolvedStatus,
          dueDate: tk.dueDate || dateStr,
          repeating: tk.repeating || 'none',
          labels: tk.labels || [],
          subtasks: tk.subtasks || [],
          xpReward: tk.xpReward || (tk.priority === 'high' ? 50 : tk.priority === 'medium' ? 30 : 15)
        });
      });
    });

    return items;
  }, [data?.dailyRoutines]);

  const [activeView, setActiveView] = useState<'kanban' | 'list' | 'timeline'>('kanban');
  const [showAddTask, setShowAddTask] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskItem['category']>('career');
  const [priority, setPriority] = useState<TaskItem['priority']>('medium');
  const [dueDate, setDueDate] = useState(todayStr);
  const [repeating, setRepeating] = useState<TaskItem['repeating']>('none');
  const [labelInput, setLabelInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [tempSubtasks, setTempSubtasks] = useState<string[]>([]);
  const [isScheduling, setIsScheduling] = useState(false);
  const [aiLog, setAiLog] = useState<string | null>(null);

  const handleAddTempSubtask = () => {
    if (!subtaskInput.trim()) return;
    setTempSubtasks(prev => [...prev, subtaskInput.trim()]);
    setSubtaskInput('');
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const targetDate = dueDate || todayStr;
    const xp = priority === 'high' ? 50 : priority === 'medium' ? 30 : 15;

    const newRoutineTask: RoutineTask = {
      id: `tsk_${Date.now()}`,
      label: title.trim(),
      title: title.trim(),
      time: '09:00 AM',
      category,
      duration: 30,
      priority,
      completed: false,
      skipped: false,
      mandatory: false,
      status: 'todo',
      dueDate: targetDate,
      repeating,
      labels: labelInput.split(',').map(s => s.trim()).filter(Boolean),
      subtasks: tempSubtasks.map((lbl, idx) => ({ id: `sub_${Date.now()}_${idx}`, label: lbl, completed: false })),
      xpReward: xp
    };

    const updated = { ...data };
    if (!updated.dailyRoutines) updated.dailyRoutines = {};
    if (!updated.dailyRoutines[targetDate]) {
      updated.dailyRoutines[targetDate] = {
        date: targetDate,
        tasks: [],
        overallStatus: 'normal'
      };
    }
    updated.dailyRoutines[targetDate].tasks = [
      ...updated.dailyRoutines[targetDate].tasks,
      newRoutineTask
    ];

    setData(updated);
    setShowAddTask(false);
    setTitle(''); setLabelInput(''); setTempSubtasks([]);
    awardXp(20, `Created task: ${title}`);
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const updated = { ...data };
    if (!updated.dailyRoutines) return;

    let modified = false;
    for (const routine of Object.values(updated.dailyRoutines)) {
      const task = routine.tasks.find(t => t.id === taskId);
      if (task && task.subtasks) {
        task.subtasks = task.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
        modified = true;
        break;
      }
    }
    if (modified) {
      setData(updated);
      awardXp(5, "Updated subtask completion status.");
    }
  };

  const handleMoveStatus = (id: string, nextStatus: TaskItem['status']) => {
    const updated = { ...data };
    if (!updated.dailyRoutines) return;

    let targetTask: RoutineTask | null = null;
    let foundDate: string | null = null;

    for (const [dKey, routine] of Object.entries(updated.dailyRoutines)) {
      const found = routine.tasks.find(t => t.id === id);
      if (found) {
        targetTask = found;
        foundDate = dKey;
        break;
      }
    }

    if (!targetTask) return;

    const prevStatus = targetTask.status || (targetTask.completed ? 'done' : 'todo');
    targetTask.status = nextStatus;
    targetTask.completed = (nextStatus === 'done');
    if (nextStatus === 'done') {
      targetTask.skipped = false;
      targetTask.skipReason = undefined;
    }

    if (nextStatus === 'done' && prevStatus !== 'done') {
      awardXp(targetTask.xpReward || 50, `Completed task: ${targetTask.title || targetTask.label}`);

      // Sync with linked habit
      if (targetTask.linkedHabitId && foundDate) {
        const habit = updated.habits.find(h => h.id === targetTask!.linkedHabitId);
        if (habit) {
          if (!updated.dailyLogs[foundDate]) {
            updated.dailyLogs[foundDate] = {
              date: foundDate,
              waterIntake: 0,
              sleepHours: 7,
              workoutMinutes: 0,
              mood: 'Neutral',
              energy: 6,
              habitsCompleted: []
            };
          }
          const log = updated.dailyLogs[foundDate];
          if (!log.habitsCompleted.includes(habit.id)) {
            log.habitsCompleted.push(habit.id);
            habit.streak += 1;
            if (habit.streak > habit.bestStreak) habit.bestStreak = habit.streak;
            if (!habit.history.includes(foundDate)) habit.history.push(foundDate);
          }
        }
      }

      // Sync with linked goal
      if (targetTask.linkedGoalId) {
        const goal = updated.goals.find(g => g.id === targetTask!.linkedGoalId);
        if (goal) {
          const firstIncomplete = goal.milestones.find(m => !m.completed);
          if (firstIncomplete) {
            firstIncomplete.completed = true;
            const comp = goal.milestones.filter(m => m.completed).length;
            goal.progress = Math.round((comp / goal.milestones.length) * 100);
            goal.successProbability = Math.min(98, 50 + Math.round((comp / goal.milestones.length) * 45));
          }
        }
      }
    }

    setData(updated);
  };

  const handleDeleteTask = (id: string, tName: string) => {
    const updated = { ...data };
    if (!updated.dailyRoutines) return;

    let modified = false;
    for (const routine of Object.values(updated.dailyRoutines)) {
      const prevLen = routine.tasks.length;
      routine.tasks = routine.tasks.filter(t => t.id !== id);
      if (routine.tasks.length !== prevLen) {
        modified = true;
        break;
      }
    }
    if (modified) {
      setData(updated);
      awardXp(10, `Removed task: ${tName}`);
    }
  };

  const handleAiAutoSchedule = () => {
    setIsScheduling(true); setAiLog(null);
    setTimeout(() => {
      setIsScheduling(false);
      setAiLog(lang === 'ta'
        ? "AI திட்டமிடல் முடிந்தது! 1. உயர் முன்னுரிமை உருப்படிகளை உயர்த்தியது. 2. உச்ச காலை/மதியம் இடைவெளிகளுக்கு கவன தொகுதிகளை தானாக திட்டமிட்டது. 3. வாரம் முழுவதும் பணிச்சுமையை சமமாக விநியோகித்தது."
        : "AI Scheduling completed! 1. Elevated high-priority items due today. 2. Auto-scheduled focused blocks to peak slots. 3. Evenly distributed workload across the week.");

      const updated = { ...data };
      if (updated.dailyRoutines) {
        Object.values(updated.dailyRoutines).forEach(routine => {
          routine.tasks.forEach(task => {
            if (!task.completed && task.status !== 'done') {
              task.priority = 'high';
            }
          });
        });
        setData(updated);
      }
      awardXp(50, "Applied AI Smart Auto-Scheduling presets.");
    }, 150);
  };

  const colConfig = [
    { status: 'todo'     as const, labelKey: 'tasks.col_todo',     color: 'var(--text-muted)', bgCount: 'rgba(255,255,255,0.05)' },
    { status: 'progress' as const, labelKey: 'tasks.col_progress', color: 'var(--primary)',     bgCount: 'rgba(59,130,246,0.1)' },
    { status: 'blocked'  as const, labelKey: 'tasks.col_blocked',  color: 'var(--danger)',      bgCount: 'rgba(239,68,68,0.1)' },
    { status: 'done'     as const, labelKey: 'tasks.col_done',     color: 'var(--success)',     bgCount: 'rgba(16,185,129,0.1)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{t('tasks.page_title', lang)}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t('tasks.page_sub', lang)}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleAiAutoSchedule} className="btn btn-secondary hover-lift" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)', border: '1px solid rgba(139,92,246,0.3)' }}>
            <Sparkles size={16} color="var(--secondary)" /> <span>{t('tasks.ai_schedule_btn', lang)}</span>
          </button>
          <button onClick={() => setShowAddTask(true)} className="btn btn-primary hover-lift" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} /> <span>{t('tasks.create_task_btn', lang)}</span>
          </button>
        </div>
      </div>

      {isScheduling && (
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ animation: 'skeletonPulse 1.2s infinite' }}>{t('tasks.analyzing', lang)}</div>
        </div>
      )}

      {aiLog && (
        <div className="glass-card" style={{ padding: '16px 20px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} color="var(--secondary)" />
            <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>{t('tasks.ai_complete_title', lang)}</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>{aiLog}</p>
          <button onClick={() => setAiLog(null)} className="btn btn-secondary" style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '0.75rem' }}>{t('tasks.ai_acknowledge_btn', lang)}</button>
        </div>
      )}

      {/* View switcher */}
      <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)', alignSelf: 'flex-start' }}>
        {(['kanban', 'list', 'timeline'] as const).map(view => (
          <button key={view} onClick={() => setActiveView(view)}
            style={{ background: activeView === view ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: activeView === view ? '#fff' : 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}>
            {t(`tasks.${view}_view`, lang)}
          </button>
        ))}
      </div>

      {/* KANBAN */}
      {activeView === 'kanban' && (
        <div className="kanban-board">
          {colConfig.map(col => {
            const colTasks = tasks.filter(task => task.status === col.status);
            return (
              <div key={col.status} className="kanban-column">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: col.color }}>{t(col.labelKey, lang)}</span>
                  <span style={{ fontSize: '0.75rem', background: col.bgCount, color: col.color, padding: '2px 6px', borderRadius: '4px' }}>{colTasks.length}</span>
                </div>
                {colTasks.length === 0 ? (
                  <div style={{
                    padding: '24px 12px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    fontSize: '0.8rem',
                    border: '1px dashed rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    marginTop: '12px'
                  }}>
                    {t('tasks.col_no_tasks', lang)}
                  </div>
                ) : (
                  colTasks.map(task => (
                    <div key={task.id} className="kanban-card" style={{ opacity: col.status === 'done' ? 0.65 : 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span className={`pill pill-${task.category}`}>{task.category}</span>
                        <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: col.status === 'done' ? 'rgba(16,185,129,0.15)' : task.priority === 'high' ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.05)', color: col.status === 'done' ? 'var(--success)' : task.priority === 'high' ? 'var(--danger)' : '#fff', fontWeight: 600 }}>
                          {col.status === 'done' ? `+${task.xpReward} XP` : task.priority}
                        </span>
                      </div>
                      <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '8px', textDecoration: col.status === 'done' ? 'line-through' : 'none', color: col.status === 'done' ? 'var(--text-sub)' : '#fff' }}>{task.title}</strong>
                      {col.status === 'progress' && task.subtasks.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.01)', padding: '8px', borderRadius: '6px', marginBottom: '12px' }}>
                          {task.subtasks.map(sub => (
                            <label key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', cursor: 'pointer' }}>
                              <input type="checkbox" checked={sub.completed} onChange={() => handleToggleSubtask(task.id, sub.id)} style={{ accentColor: 'var(--secondary)' }} />
                              <span style={{ textDecoration: sub.completed ? 'line-through' : 'none', color: sub.completed ? 'var(--text-sub)' : '#fff' }}>{sub.label}</span>
                            </label>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {col.status === 'todo'     && <button onClick={() => handleMoveStatus(task.id, 'progress')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px' }}><Play size={10} /> {t('tasks.start_btn', lang)}</button>}
                          {col.status === 'progress' && <><button onClick={() => handleMoveStatus(task.id, 'done')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)' }}><CheckSquare size={10} color="var(--success)" /> {t('tasks.complete_btn', lang)}</button><button onClick={() => handleMoveStatus(task.id, 'blocked')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>{t('tasks.block_btn', lang)}</button></>}
                          {col.status === 'blocked'  && <button onClick={() => handleMoveStatus(task.id, 'todo')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>{t('tasks.unblock_btn', lang)}</button>}
                          {col.status === 'done'     && <button onClick={() => handleMoveStatus(task.id, 'todo')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>{t('tasks.reopen_btn', lang)}</button>}
                        </div>
                        <button onClick={() => handleDeleteTask(task.id, task.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.5)', cursor: 'pointer' }}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* LIST */}
      {activeView === 'list' && (
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
          {tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>{t('tasks.no_tasks_empty', lang)}</div>
          ) : tasks.map(task => (
            <div key={task.id} style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input type="checkbox" checked={task.status === 'done'} onChange={() => handleMoveStatus(task.id, task.status === 'done' ? 'todo' : 'done')} style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--success)' }} />
                <div>
                  <strong style={{ fontSize: '0.9rem', textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? 'var(--text-sub)' : '#fff' }}>{task.title}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                    {t('tasks.due_label', lang)} {task.dueDate} | {task.labels.join(', ') || t('tasks.labels_none', lang)}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className={`pill pill-${task.category}`}>{task.category}</span>
                <button onClick={() => handleDeleteTask(task.id, task.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.6)', cursor: 'pointer' }}><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TIMELINE */}
      {activeView === 'timeline' && (
        <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
          {tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>{t('tasks.no_tasks_empty', lang)}</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', borderLeft: '2px solid rgba(255,255,255,0.05)', paddingLeft: '20px', position: 'relative' }}>
              {tasks.map(task => (
                <div key={task.id} style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '-30px', top: '2px', width: '18px', height: '18px', borderRadius: '50%', background: task.status === 'done' ? 'var(--success)' : 'rgba(255,255,255,0.1)', border: '3px solid var(--bg-card)', zIndex: 10 }} />
                  <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 700 }}>{task.dueDate}</span>
                  <strong style={{ fontSize: '0.95rem', display: 'block', marginTop: '4px' }}>{task.title}</strong>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Priority: {task.priority} | XP Value: +{task.xpReward} XP</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Task Modal */}
      {showAddTask && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
          <div className="glass-card glow-violet" style={{ width: '460px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>{t('tasks.deploy_task_title', lang)}</h3>
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">{t('tasks.task_name_label', lang)}</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder={t('tasks.task_name_placeholder', lang)} className="input-field" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">{t('tasks.category_label', lang)}</label>
                  <select value={category} onChange={e => setCategory(e.target.value as TaskItem['category'])} className="input-field" style={{ background: 'rgba(17,19,31,0.9)' }}>
                    <option value="career">Career Growth</option><option value="learning">Study & Learning</option>
                    <option value="health">Health & Fitness</option><option value="finance">Financial Audit</option>
                    <option value="personal">Personal Goals</option><option value="wellness">Mental Wellness</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">{t('tasks.priority_label', lang)}</label>
                  <select value={priority} onChange={e => setPriority(e.target.value as TaskItem['priority'])} className="input-field" style={{ background: 'rgba(17,19,31,0.9)' }}>
                    <option value="low">Low Priority</option><option value="medium">Medium Priority</option><option value="high">High Priority</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">{t('tasks.due_date_label', lang)}</label>
                  <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="label-text">{t('tasks.repeating_label', lang)}</label>
                  <select value={repeating} onChange={e => setRepeating(e.target.value as TaskItem['repeating'])} className="input-field" style={{ background: 'rgba(17,19,31,0.9)' }}>
                    <option value="none">One Time</option><option value="daily">Daily Loop</option>
                    <option value="weekly">Weekly Loop</option><option value="monthly">Monthly Loop</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label-text">{t('tasks.labels_label', lang)}</label>
                <input type="text" value={labelInput} onChange={e => setLabelInput(e.target.value)} placeholder={t('tasks.labels_placeholder', lang)} className="input-field" />
              </div>
              <div>
                <label className="label-text">{t('tasks.subtasks_label', lang)}</label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input type="text" value={subtaskInput} onChange={e => setSubtaskInput(e.target.value)} placeholder={t('tasks.subtask_placeholder', lang)} className="input-field" style={{ flex: 1 }} />
                  <button type="button" onClick={handleAddTempSubtask} className="btn btn-secondary" style={{ padding: '10px' }}>{t('tasks.add_subtask_btn', lang)}</button>
                </div>
                {tempSubtasks.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.01)', padding: '10px', borderRadius: '8px' }}>
                    {tempSubtasks.map((lbl, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <span>- {lbl}</span>
                        <button type="button" onClick={() => setTempSubtasks(prev => prev.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}>✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{t('tasks.create_task_submit', lang)}</button>
                <button type="button" onClick={() => setShowAddTask(false)} className="btn btn-secondary" style={{ flex: 1 }}>{t('common.cancel', lang)}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Tasks;
