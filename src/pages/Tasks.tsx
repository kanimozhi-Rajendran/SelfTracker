import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Calendar, 
  Tag, 
  AlertCircle, 
  CheckSquare, 
  ChevronRight, 
  Layers, 
  ListTodo, 
  Clock, 
  Play,
  CheckCircle2
} from 'lucide-react';
import type { LifeOSData } from '../db/db';

interface TasksProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface Subtask {
  id: string;
  label: string;
  completed: boolean;
}

interface TaskItem {
  id: string;
  title: string;
  category: 'career' | 'learning' | 'health' | 'finance' | 'personal' | 'wellness';
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'progress' | 'blocked' | 'done';
  dueDate: string;
  repeating: 'none' | 'daily' | 'weekly' | 'monthly';
  labels: string[];
  subtasks: Subtask[];
  xpReward: number;
}

export const Tasks: React.FC<TasksProps> = ({ data, setData, awardXp }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Mock initial tasks
  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: 'tsk_1',
      title: 'Draft Senior Software Engineer Portfolio Resume',
      category: 'career',
      priority: 'high',
      status: 'progress',
      dueDate: todayStr,
      repeating: 'none',
      labels: ['career', 'writing'],
      subtasks: [
        { id: 'sub_1', label: 'Write summary introduction', completed: true },
        { id: 'sub_2', label: 'Detail FAANG experience metrics', completed: false }
      ],
      xpReward: 60
    },
    {
      id: 'tsk_2',
      title: 'Practice 3 Leetcode Medium Tree Recursion tasks',
      category: 'learning',
      priority: 'high',
      status: 'todo',
      dueDate: todayStr,
      repeating: 'daily',
      labels: ['algorithms', 'coding'],
      subtasks: [],
      xpReward: 40
    },
    {
      id: 'tsk_3',
      title: 'Log daily ledger entries & discretionary audit',
      category: 'finance',
      priority: 'medium',
      status: 'done',
      dueDate: todayStr,
      repeating: 'daily',
      labels: ['audit', 'saving'],
      subtasks: [],
      xpReward: 20
    },
    {
      id: 'tsk_4',
      title: 'Schedule doctor appointment medical checkup',
      category: 'health',
      priority: 'low',
      status: 'blocked',
      dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
      repeating: 'none',
      labels: ['health', 'biometrics'],
      subtasks: [],
      xpReward: 30
    }
  ]);

  const [activeView, setActiveView] = useState<'kanban' | 'list' | 'timeline'>('kanban');
  
  // Modal states
  const [showAddTask, setShowAddTask] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskItem['category']>('career');
  const [priority, setPriority] = useState<TaskItem['priority']>('medium');
  const [dueDate, setDueDate] = useState(todayStr);
  const [repeating, setRepeating] = useState<TaskItem['repeating']>('none');
  const [labelInput, setLabelInput] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [tempSubtasks, setTempSubtasks] = useState<string[]>([]);

  // AI Scheduling helper
  const [isScheduling, setIsScheduling] = useState(false);
  const [aiLog, setAiLog] = useState<string | null>(null);

  // Add temporary subtask
  const handleAddTempSubtask = () => {
    if (!subtaskInput.trim()) return;
    setTempSubtasks(prev => [...prev, subtaskInput.trim()]);
    setSubtaskInput('');
  };

  // Submit task
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTsk: TaskItem = {
      id: `tsk_${Date.now()}`,
      title: title.trim(),
      category,
      priority,
      status: 'todo',
      dueDate,
      repeating,
      labels: labelInput.split(',').map(s => s.trim()).filter(Boolean),
      subtasks: tempSubtasks.map((label, idx) => ({ id: `sub_${Date.now()}_${idx}`, label, completed: false })),
      xpReward: priority === 'high' ? 50 : priority === 'medium' ? 30 : 15
    };

    setTasks(prev => [...prev, newTsk]);
    setShowAddTask(false);
    
    // Reset state
    setTitle('');
    setLabelInput('');
    setTempSubtasks([]);
    awardXp(20, `Created task: ${title}`);
  };

  // Toggle subtask status
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedSubs = t.subtasks.map(s => s.id === subtaskId ? { ...s, completed: !s.completed } : s);
      return { ...t, subtasks: updatedSubs };
    }));
    awardXp(5, "Updated subtask completion status.");
  };

  // Move task status
  const handleMoveStatus = (id: string, nextStatus: TaskItem['status']) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== id) return t;
      if (nextStatus === 'done' && t.status !== 'done') {
        awardXp(t.xpReward, `Completed task: ${t.title}`);
      }
      return { ...t, status: nextStatus };
    }));
  };

  // Delete task
  const handleDeleteTask = (id: string, tName: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    awardXp(10, `Removed task: ${tName}`);
  };

  // Simulated AI Smart Auto-Scheduling
  const handleAiAutoSchedule = () => {
    setIsScheduling(true);
    setAiLog(null);

    setTimeout(() => {
      setIsScheduling(false);
      setAiLog(
        "AI Scheduling analysis completed! 1. Elevated 'Practice 3 Leetcode Medium Tree Recursion' priority to high because the deadline is today. 2. Auto-scheduled 'Draft Senior Software Engineer Portfolio Resume' to 01:00 PM when active focus levels peak. 3. Rescheduled 'Schedule doctor appointment checkup' due date by 1 day to alleviate task load density."
      );
      
      // Mutate task states to simulate AI organization
      setTasks(prev => prev.map(t => {
        if (t.id === 'tsk_2') return { ...t, priority: 'high' };
        if (t.id === 'tsk_4') {
          const tom = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
          return { ...t, dueDate: tom };
        }
        return t;
      }));

      awardXp(50, "Applied AI Smart Auto-Scheduling presets.");
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Task Center</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Coordinate workflows, manage milestones, and leverage AI auto-scheduling
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={handleAiAutoSchedule}
            className="btn btn-secondary hover-lift"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)', border: '1px solid rgba(139,92,246,0.3)' }}
          >
            <Sparkles size={16} color="var(--secondary)" />
            <span>AI Auto-Schedule</span>
          </button>
          <button 
            onClick={() => setShowAddTask(true)}
            className="btn btn-primary hover-lift"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* AI alert status */}
      {isScheduling && (
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ animation: 'skeletonPulse 1.2s infinite' }}>Analyzing workload density & energy slots...</div>
        </div>
      )}

      {aiLog && (
        <div className="glass-card" style={{ padding: '16px 20px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} color="var(--secondary)" />
            <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>AI Auto-Scheduling Completed</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
            {aiLog}
          </p>
          <button 
            onClick={() => setAiLog(null)}
            className="btn btn-secondary"
            style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '0.75rem', marginTop: '6px' }}
          >
            Acknowledge Changes
          </button>
        </div>
      )}

      {/* View Switchers */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          {(['kanban', 'list', 'timeline'] as const).map(view => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              style={{
                background: activeView === view ? 'rgba(255,255,255,0.06)' : 'none',
                border: 'none', color: activeView === view ? '#fff' : 'var(--text-muted)',
                fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px',
                cursor: 'pointer', textTransform: 'capitalize'
              }}
            >
              {view} View
            </button>
          ))}
        </div>
      </div>

      {/* ========================================== */}
      {/* 1. KANBAN VIEW */}
      {/* ========================================== */}
      {activeView === 'kanban' && (
        <div className="kanban-board">
          
          {/* Column: TO DO */}
          <div className="kanban-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>TO DO</span>
              <span style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px' }}>
                {tasks.filter(t => t.status === 'todo').length}
              </span>
            </div>
            
            {tasks.filter(t => t.status === 'todo').map(task => (
              <div key={task.id} className="kanban-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className={`pill pill-${task.category}`}>{task.category}</span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: task.priority === 'high' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)', color: task.priority === 'high' ? 'var(--danger)' : '#fff', fontWeight: 600 }}>{task.priority}</span>
                </div>
                <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '8px' }}>{task.title}</strong>
                <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                  {task.labels.map(l => (
                    <span key={l} style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', padding: '2px 6px', borderRadius: '4px' }}>#{l}</span>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                  <button onClick={() => handleMoveStatus(task.id, 'progress')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Play size={10} /> Start
                  </button>
                  <button onClick={() => handleDeleteTask(task.id, task.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.5)', cursor: 'pointer' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Column: IN PROGRESS */}
          <div className="kanban-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>IN PROGRESS</span>
              <span style={{ fontSize: '0.75rem', background: 'rgba(59,130,246,0.1)', color: 'var(--primary)', padding: '2px 6px', borderRadius: '4px' }}>
                {tasks.filter(t => t.status === 'progress').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'progress').map(task => (
              <div key={task.id} className="kanban-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className={`pill pill-${task.category}`}>{task.category}</span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: task.priority === 'high' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)', color: task.priority === 'high' ? 'var(--danger)' : '#fff', fontWeight: 600 }}>{task.priority}</span>
                </div>
                <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '8px' }}>{task.title}</strong>
                
                {/* Render subtasks checklist */}
                {task.subtasks.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(255,255,255,0.01)', padding: '8px', borderRadius: '6px', marginBottom: '12px' }}>
                    {task.subtasks.map(sub => (
                      <label key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={sub.completed} 
                          onChange={() => handleToggleSubtask(task.id, sub.id)}
                          style={{ accentColor: 'var(--secondary)' }}
                        />
                        <span style={{ textDecoration: sub.completed ? 'line-through' : 'none', color: sub.completed ? 'var(--text-sub)' : '#fff' }}>{sub.label}</span>
                      </label>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                  <button onClick={() => handleMoveStatus(task.id, 'done')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)' }}>
                    <CheckSquare size={10} color="var(--success)" /> Complete
                  </button>
                  <button onClick={() => handleMoveStatus(task.id, 'blocked')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                    Block
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Column: BLOCKED */}
          <div className="kanban-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--danger)' }}>BLOCKED</span>
              <span style={{ fontSize: '0.75rem', background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', padding: '2px 6px', borderRadius: '4px' }}>
                {tasks.filter(t => t.status === 'blocked').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'blocked').map(task => (
              <div key={task.id} className="kanban-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className={`pill pill-${task.category}`}>{task.category}</span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: '#fff', fontWeight: 600 }}>{task.priority}</span>
                </div>
                <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '8px' }}>{task.title}</strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                  <button onClick={() => handleMoveStatus(task.id, 'todo')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                    Unblock
                  </button>
                  <button onClick={() => handleDeleteTask(task.id, task.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.5)', cursor: 'pointer' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Column: DONE */}
          <div className="kanban-column">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--success)' }}>DONE</span>
              <span style={{ fontSize: '0.75rem', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px' }}>
                {tasks.filter(t => t.status === 'done').length}
              </span>
            </div>

            {tasks.filter(t => t.status === 'done').map(task => (
              <div key={task.id} className="kanban-card" style={{ opacity: 0.65 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span className={`pill pill-${task.category}`}>{task.category}</span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(16,185,129,0.15)', color: 'var(--success)', fontWeight: 600 }}>+{task.xpReward} XP</span>
                </div>
                <strong style={{ fontSize: '0.9rem', display: 'block', marginBottom: '8px', textDecoration: 'line-through', color: 'var(--text-sub)' }}>{task.title}</strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                  <button onClick={() => handleMoveStatus(task.id, 'todo')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                    Reopen
                  </button>
                  <button onClick={() => handleDeleteTask(task.id, task.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.5)', cursor: 'pointer' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ========================================== */}
      {/* 2. LIST VIEW */}
      {/* ========================================== */}
      {activeView === 'list' && (
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
          {tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No tasks currently tracked.
            </div>
          ) : (
            tasks.map(task => (
              <div 
                key={task.id} 
                style={{
                  padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-color)', borderRadius: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input 
                    type="checkbox" 
                    checked={task.status === 'done'}
                    onChange={() => handleMoveStatus(task.id, task.status === 'done' ? 'todo' : 'done')}
                    style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--success)' }}
                  />
                  <div>
                    <strong style={{ fontSize: '0.9rem', textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? 'var(--text-sub)' : '#fff' }}>{task.title}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                      Due: {task.dueDate} | Labels: {task.labels.join(', ') || 'none'}
                    </span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={`pill pill-${task.category}`}>{task.category}</span>
                  <button onClick={() => handleDeleteTask(task.id, task.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.6)', cursor: 'pointer' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ========================================== */}
      {/* 3. TIMELINE VIEW */}
      {/* ========================================== */}
      {activeView === 'timeline' && (
        <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', borderLeft: '2px solid rgba(255,255,255,0.05)', paddingLeft: '20px', position: 'relative' }}>
            {tasks.map((task, idx) => (
              <div key={task.id} style={{ position: 'relative' }}>
                {/* Timeline node */}
                <div style={{
                  position: 'absolute', left: '-30px', top: '2px',
                  width: '18px', height: '18px', borderRadius: '50%',
                  background: task.status === 'done' ? 'var(--success)' : 'rgba(255,255,255,0.1)',
                  border: '3px solid var(--bg-card)', zIndex: 10
                }} />

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 700 }}>{task.dueDate}</span>
                  <strong style={{ fontSize: '0.95rem', display: 'block', marginTop: '4px' }}>{task.title}</strong>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Priority: {task.priority} | XP Value: +{task.xpReward} XP
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Task Modal */}
      {showAddTask && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)',
          zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '24px'
        }}>
          <div className="glass-card glow-violet" style={{ width: '460px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>Deploy New Task</h3>
            
            <form onSubmit={handleCreateTask} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">Task Name</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="e.g. Prepare system design slides"
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">Category</label>
                  <select 
                    value={category} 
                    onChange={e => setCategory(e.target.value as any)} 
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.9)' }}
                  >
                    <option value="career">Career Growth</option>
                    <option value="learning">Study & Learning</option>
                    <option value="health">Health & Fitness</option>
                    <option value="finance">Financial Audit</option>
                    <option value="personal">Personal Goals</option>
                    <option value="wellness">Mental Wellness</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Priority</label>
                  <select 
                    value={priority} 
                    onChange={e => setPriority(e.target.value as any)} 
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.9)' }}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">Due Date</label>
                  <input 
                    type="date" 
                    value={dueDate} 
                    onChange={e => setDueDate(e.target.value)} 
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Repeating Frequency</label>
                  <select 
                    value={repeating} 
                    onChange={e => setRepeating(e.target.value as any)} 
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.9)' }}
                  >
                    <option value="none">One Time</option>
                    <option value="daily">Daily Loop</option>
                    <option value="weekly">Weekly Loop</option>
                    <option value="monthly">Monthly Loop</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label-text">Labels (comma separated)</label>
                <input 
                  type="text" 
                  value={labelInput} 
                  onChange={e => setLabelInput(e.target.value)} 
                  placeholder="e.g. coding, AWS, mind"
                  className="input-field"
                />
              </div>

              {/* Subtasks block */}
              <div>
                <label className="label-text">Subtasks checklist</label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <input 
                    type="text" 
                    value={subtaskInput} 
                    onChange={e => setSubtaskInput(e.target.value)} 
                    placeholder="Add step item"
                    className="input-field"
                    style={{ flex: 1 }}
                  />
                  <button type="button" onClick={handleAddTempSubtask} className="btn btn-secondary" style={{ padding: '10px' }}>Add</button>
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
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create Task
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddTask(false)} 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
