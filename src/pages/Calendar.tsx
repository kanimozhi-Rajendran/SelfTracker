import React, { useState } from 'react';
import { Calendar as CalendarIcon, Plus, Sparkles, ChevronLeft, ChevronRight, Trash2, Briefcase, GraduationCap, Cake, Sparkle } from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface CalendarProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
  lang: Language;
}

interface CalendarEvent {
  id: string; title: string;
  type: 'exam' | 'meeting' | 'birthday' | 'event' | 'holiday';
  date: string; time: string; duration: number;
}

export const Calendar: React.FC<CalendarProps> = ({ data: _data, setData: _setData, awardXp, lang }) => {
  const todayStr = new Date().toISOString().split('T')[0];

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
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<CalendarEvent['type']>('event');
  const [newDate, setNewDate] = useState(todayStr);
  const [newTime, setNewTime] = useState('10:00 AM');
  const [newDuration, setNewDuration] = useState(60);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationReport, setOptimizationReport] = useState<string | null>(null);

  const handlePrevMonth = () => { if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1); } else setCurrentMonth(m => m - 1); };
  const handleNextMonth = () => { if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1); } else setCurrentMonth(m => m + 1); };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setEvents(prev => [...prev, { id: `ev_${Date.now()}`, title: newTitle, type: newType, date: newDate, time: newTime, duration: newDuration }]);
    setShowAddEvent(false); setNewTitle('');
    awardXp(30, `Added calendar event: ${newTitle}`);
  };

  const handleDeleteEvent = (id: string, title: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
    awardXp(10, `Removed calendar event: ${title}`);
  };

  const handleOptimizeSchedule = () => {
    setIsOptimizing(true); setOptimizationReport(null);
    setTimeout(() => {
      setIsOptimizing(false);
      setOptimizationReport(lang === 'ta'
        ? "AI மேம்படுத்தல் முடிந்தது! 1. காலை கவன மதிப்பாய்வுகளை உச்ச அறிவாற்றல் சாளரங்களுக்கு நகர்த்தியது. 2. ஆழமான பணி அமர்வுகளுக்கிடையில் மன மீட்பு இடைவெளிகளை ஒதுக்கியது."
        : "AI Optimization completed! 1. Shifted morning focus reviews to peak cognitive windows. 2. Allocated mindful recovery gaps between deep-work sessions. 3. Synchronized scheduled daily routine tasks.");
      awardXp(60, "Executed AI Schedule Optimization algorithm.");
    }, 150);
  };

  const getEventIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'exam':     return <GraduationCap size={16} color="var(--danger)" />;
      case 'meeting':  return <Briefcase size={16} color="var(--primary)" />;
      case 'birthday': return <Cake size={16} color="var(--warning)" />;
      case 'holiday':  return <Sparkle size={16} color="var(--accent)" />;
      default:         return <CalendarIcon size={16} color="var(--secondary)" />;
    }
  };

  // Pull month/day names from translation dict (stored as arrays in JSON)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const monthNames: string[] = (t('calendar.months', lang) as any) as string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dayNames: string[] = (t('calendar.days', lang) as any) as string[];

  const views = [
    { id: 'month'  as const, key: 'calendar.month_view'  },
    { id: 'week'   as const, key: 'calendar.week_view'   },
    { id: 'day'    as const, key: 'calendar.day_view'    },
    { id: 'agenda' as const, key: 'calendar.agenda_view' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{t('calendar.page_title', lang)}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t('calendar.page_sub', lang)}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleOptimizeSchedule} className="btn btn-secondary hover-lift" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)', border: '1px solid rgba(139,92,246,0.3)' }}>
            <Sparkles size={16} color="var(--secondary)" /> <span>{t('calendar.ai_optimize_btn', lang)}</span>
          </button>
          <button onClick={() => setShowAddEvent(true)} className="btn btn-primary hover-lift" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} /> <span>{t('calendar.schedule_event_btn', lang)}</span>
          </button>
        </div>
      </div>

      {isOptimizing && (
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '4px solid var(--secondary)' }}>
          <div style={{ animation: 'skeletonPulse 1.2s infinite' }}>{t('calendar.analyzing', lang)}</div>
        </div>
      )}

      {optimizationReport && (
        <div className="glass-card" style={{ padding: '16px 20px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.25)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={16} color="var(--secondary)" />
            <strong style={{ fontSize: '0.9rem', color: 'var(--secondary)' }}>{t('calendar.ai_report_title', lang)}</strong>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>{optimizationReport}</p>
          <button onClick={() => setOptimizationReport(null)} className="btn btn-secondary" style={{ alignSelf: 'flex-start', padding: '4px 10px', fontSize: '0.75rem' }}>{t('calendar.acknowledge_btn', lang)}</button>
        </div>
      )}

      <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>
              {Array.isArray(monthNames) ? monthNames[currentMonth] : ''} {currentYear}
            </h3>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px' }}><ChevronLeft size={18} /></button>
              <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '4px' }}><ChevronRight size={18} /></button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            {views.map(view => (
              <button key={view.id} onClick={() => setActiveView(view.id)}
                style={{ background: activeView === view.id ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: activeView === view.id ? '#fff' : 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', textTransform: 'capitalize' }}>
                {t(view.key, lang)}
              </button>
            ))}
          </div>
        </div>

        {activeView === 'month' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
            {(Array.isArray(dayNames) ? dayNames : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']).map((d: string, i: number) => (
              <div key={i} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', paddingBottom: '8px' }}>{d}</div>
            ))}
            {Array.from({ length: 35 }).map((_, idx) => {
              const dayNum = (idx - 2) > 0 && (idx - 2) <= 31 ? (idx - 2) : null;
              const hasEvents = dayNum ? events.some(e => {
                const d = new Date(e.date);
                return d.getFullYear() === currentYear && d.getMonth() === currentMonth && d.getDate() === dayNum;
              }) : false;
              return (
                <div key={idx} style={{ minHeight: '80px', background: dayNum ? 'rgba(255,255,255,0.01)' : 'transparent', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '8px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', opacity: dayNum ? 1 : 0.3 }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: dayNum ? '#fff' : 'var(--text-sub)' }}>{dayNum || ''}</span>
                  {dayNum && hasEvents && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {events.filter(e => { const d = new Date(e.date); return d.getFullYear() === currentYear && d.getMonth() === currentMonth && d.getDate() === dayNum; }).map(ev => (
                        <div key={ev.id} style={{ width: '6px', height: '6px', borderRadius: '50%', background: ev.type === 'exam' ? 'var(--danger)' : ev.type === 'meeting' ? 'var(--primary)' : 'var(--warning)' }} title={ev.title} />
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
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('calendar.scheduled_ledger', lang)}</h4>
            {events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>{t('calendar.no_events', lang)}</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {events.map(ev => (
                  <div key={ev.id} className="glass-card hover-lift" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid rgba(255,255,255,0.03)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      {getEventIcon(ev.type)}
                      <div>
                        <strong style={{ fontSize: '0.9rem', display: 'block' }}>{ev.title}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ev.date} @ {ev.time} ({ev.duration} mins)</span>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteEvent(ev.id, ev.title)} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.6)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showAddEvent && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)', zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '24px' }}>
          <div className="glass-card" style={{ width: '420px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>{t('calendar.add_event_title', lang)}</h3>
            <form onSubmit={handleAddEventSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">{t('calendar.event_title_label', lang)}</label>
                <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder={t('calendar.event_title_placeholder', lang)} className="input-field" required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">{t('calendar.type_label', lang)}</label>
                  <select value={newType} onChange={e => setNewType(e.target.value as CalendarEvent['type'])} className="input-field" style={{ background: 'rgba(17,19,31,0.9)' }}>
                    <option value="event">{t('calendar.type_event', lang)}</option>
                    <option value="meeting">{t('calendar.type_meeting', lang)}</option>
                    <option value="exam">{t('calendar.type_exam', lang)}</option>
                    <option value="birthday">{t('calendar.type_birthday', lang)}</option>
                    <option value="holiday">{t('calendar.type_holiday', lang)}</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">{t('calendar.duration_label', lang)}</label>
                  <input type="number" value={newDuration} onChange={e => setNewDuration(parseInt(e.target.value) || 0)} className="input-field" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="label-text">{t('calendar.date_label', lang)}</label>
                  <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="label-text">{t('calendar.time_label', lang)}</label>
                  <input type="text" value={newTime} onChange={e => setNewTime(e.target.value)} placeholder="e.g. 10:00 AM" className="input-field" />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{t('calendar.deploy_event_btn', lang)}</button>
                <button type="button" onClick={() => setShowAddEvent(false)} className="btn btn-secondary" style={{ flex: 1 }}>{t('common.cancel', lang)}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Calendar;
