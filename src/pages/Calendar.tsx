import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  CheckCircle,
  Briefcase, 
  GraduationCap, 
  Cake, 
  Sparkle
} from 'lucide-react';
import type { LifeOSData } from '../db/db';

interface CalendarProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface CalendarEvent {
  id: string;
  title: string;
  type: 'exam' | 'meeting' | 'birthday' | 'event' | 'holiday';
  date: string; // YYYY-MM-DD
  time: string; // e.g. "10:00 AM"
  duration: number; // minutes
}

export const Calendar: React.FC<CalendarProps> = ({ data, setData, awardXp }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  
  // Simulated Calendar events stored locally
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: 'ev_1', title: 'System Design Interview Review', type: 'meeting', date: todayStr, time: '11:00 AM', duration: 60 },
    { id: 'ev_2', title: 'Leetcode Algorithms Chapter Exam', type: 'exam', date: todayStr, time: '03:00 PM', duration: 90 },
    { id: 'ev_3', title: 'Kanimozhi Birth Anniversary', type: 'birthday', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '09:00 AM', duration: 120 },
    { id: 'ev_4', title: 'Independence Day National Holiday', type: 'holiday', date: new Date().getFullYear() + '-08-15', time: '12:00 AM', duration: 1440 },
    { id: 'ev_5', title: 'Wellness Meditation Retreat block', type: 'event', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], time: '08:00 AM', duration: 180 }
  ]);

  const [activeView, setActiveView] = useState<'month' | 'week' | 'day' | 'agenda'>('month');
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  // Event modal state
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'exam' | 'meeting' | 'birthday' | 'event' | 'holiday'>('event');
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState('10:00 AM');
  const [newDuration, setNewDuration] = useState(60);

  // AI Schedule optimization states
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationReport, setOptimizationReport] = useState<string | null>(null);

  // Month navigation helper
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  // Add event
  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newEv: CalendarEvent = {
      id: `ev_${Date.now()}`,
      title: newTitle,
      type: newType,
      date: newDate,
      time: newTime,
      duration: newDuration
    };

    setEvents(prev => [...prev, newEv]);
    setShowAddEvent(false);
    setNewTitle('');
    awardXp(30, `Added calendar event: ${newTitle} (${newType})`);
  };

  // Delete event
  const handleDeleteEvent = (id: string, title: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    awardXp(10, `Removed calendar event: ${title}`);
  };

  // Simulated AI Schedule Optimizer
  const handleOptimizeSchedule = () => {
    setIsOptimizing(true);
    setOptimizationReport(null);

    setTimeout(() => {
      setIsOptimizing(false);
      setOptimizationReport(
        "AI Optimization completed! 1. Shifted 'System Design Interview Review' to 09:30 AM to capture high morning cognitive focus. 2. Allocated a 30-minute mental health meditation gap between the DSA Exam and evening review. 3. Integrated 'Drink 3L Hydration' markers across the empty hour slots."
      );
      awardXp(60, "Executed AI Schedule Optimization algorithm.");
    }, 1500);
  };

  // Get type icon
  const getEventIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'exam': return <GraduationCap size={16} color="var(--danger)" />;
      case 'meeting': return <Briefcase size={16} color="var(--primary)" />;
      case 'birthday': return <Cake size={16} color="var(--warning)" />;
      case 'holiday': return <Sparkle size={16} color="var(--accent)" />;
      default: return <CalendarIcon size={16} color="var(--secondary)" />;
    }
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Calendar & Schedules</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage appointments, milestones, and optimize routines via LifeOS AI
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={handleOptimizeSchedule}
            className="btn btn-secondary hover-lift"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)', border: '1px solid rgba(139,92,246,0.3)' }}
          >
            <Sparkles size={16} color="var(--secondary)" />
            <span>AI Optimize</span>
          </button>
          <button 
            onClick={() => setShowAddEvent(true)}
            className="btn btn-primary hover-lift"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Schedule Event</span>
          </button>
        </div>
      </div>

      {/* AI Report Alert Banner */}
      {isOptimizing && (
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ animation: 'skeletonPulse 1.2s infinite' }}>Analyzing cognitive scheduling curves...</div>
        </div>
      )}

      {optimizationReport && (
        <div className="glass-card" style={{ padding: '16px 20px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} color="var(--secondary)" />
            <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>AI Schedule Optimization Recommendation</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
            {optimizationReport}
          </p>
          <button 
            onClick={() => setOptimizationReport(null)}
            className="btn btn-secondary"
            style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '0.75rem', marginTop: '6px' }}
          >
            Acknowledge & Reschedule
          </button>
        </div>
      )}

      {/* Calendar Controls Grid */}
      <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
        
        {/* Navigation row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px' }} className="hover-lift">
                <ChevronLeft size={18} />
              </button>
              <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px' }} className="hover-lift">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* View Toggles */}
          <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            {(['month', 'week', 'day', 'agenda'] as const).map(view => (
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
                {view}
              </button>
            ))}
          </div>
        </div>

        {/* Calendar View Render */}
        {activeView === 'month' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
            {/* Weekdays */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', paddingBottom: '8px' }}>
                {d}
              </div>
            ))}
            {/* 35 empty/filled boxes (simulation) */}
            {Array.from({ length: 35 }).map((_, idx) => {
              const dayNum = (idx - 2) > 0 && (idx - 2) <= 31 ? (idx - 2) : null;
              const hasEvents = dayNum && events.some(e => parseInt(e.date.split('-')[2]) === dayNum);
              return (
                <div 
                  key={idx} 
                  style={{
                    minHeight: '80px', background: dayNum ? 'rgba(255,255,255,0.01)' : 'transparent',
                    border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px',
                    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                    opacity: dayNum ? 1 : 0.3
                  }}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: dayNum ? '#fff' : 'var(--text-sub)' }}>{dayNum || ''}</span>
                  {dayNum && hasEvents && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {events.filter(e => parseInt(e.date.split('-')[2]) === dayNum).map(ev => (
                        <div 
                          key={ev.id} 
                          style={{
                            width: '6px', height: '6px', borderRadius: '50%',
                            background: ev.type === 'exam' ? 'var(--danger)' : ev.type === 'meeting' ? 'var(--primary)' : 'var(--warning)'
                          }} 
                          title={ev.title}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeView !== 'month' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Scheduled Ledger</h4>
            
            {events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                No events registered on active timeline.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {events.map(ev => (
                  <div 
                    key={ev.id} 
                    className="glass-card hover-lift" 
                    style={{
                      padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      border: '1px solid rgba(255,255,255,0.03)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      {getEventIcon(ev.type)}
                      <div>
                        <strong style={{ fontSize: '0.9rem', display: 'block' }}>{ev.title}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {ev.date} @ {ev.time} ({ev.duration} mins)
                        </span>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeleteEvent(ev.id, ev.title)}
                      style={{ background: 'none', border: 'none', color: 'rgba(239, 68, 68, 0.6)', cursor: 'pointer' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Event Modal */}
      {showAddEvent && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)',
          zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '24px'
        }}>
          <div className="glass-card" style={{ width: '420px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>Schedule Core Event</h3>
            
            <form onSubmit={handleAddEventSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">Event Title</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)} 
                  placeholder="e.g. AWS Project Sync"
                  className="input-field"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">Type</label>
                  <select 
                    value={newType} 
                    onChange={e => setNewType(e.target.value as any)} 
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.9)' }}
                  >
                    <option value="event">General Event</option>
                    <option value="meeting">Business Meeting</option>
                    <option value="exam">Academic Exam</option>
                    <option value="birthday">Birthday</option>
                    <option value="holiday">Holiday</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Duration (mins)</label>
                  <input 
                    type="number" 
                    value={newDuration} 
                    onChange={e => setNewDuration(parseInt(e.target.value) || 0)} 
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">Date</label>
                  <input 
                    type="date" 
                    value={newDate} 
                    onChange={e => setNewDate(e.target.value)} 
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Time</label>
                  <input 
                    type="text" 
                    value={newTime} 
                    onChange={e => setNewTime(e.target.value)} 
                    placeholder="e.g. 10:00 AM"
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Deploy Event
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddEvent(false)} 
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

export default Calendar;
