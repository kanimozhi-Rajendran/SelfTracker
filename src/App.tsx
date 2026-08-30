import React, { useState, useEffect } from 'react';
import { dbService } from './db/dbService';
import { getInitialData } from './db/db';
import type { LifeOSData } from './db/db';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Habits from './pages/Habits';
import Settings from './pages/Settings';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';
import Calendar from './pages/Calendar';
import Tasks from './pages/Tasks';
import { Subjects } from './pages/Subjects';
import { isStudentPersona } from './db/dbService';
import { Award, X, Bell } from 'lucide-react';
import { getStoredLanguage } from './i18n/i18n';
import type { Language } from './i18n/i18n';

export const App: React.FC = () => {
  const [sessionEmail, setSessionEmail] = useState<string | null>(dbService.getActiveUserEmail());
  const [isOnboarded, setIsOnboarded] = useState<boolean>(false);
  const [data, setData] = useState<LifeOSData | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [lang, setLang] = useState<Language>('en');

  const [toast, setToast] = useState<{ show: boolean; xp: number; message: string }>({
    show: false, xp: 0, message: ''
  });
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [leveledUpTo, setLeveledUpTo] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 'not_1', text: 'Hydration Reminder: Drink a glass of water', type: 'health', time: '08:00 AM' },
    { id: 'not_2', text: 'Routine Alert: Afternoon Focused Study Block', type: 'learning', time: '03:00 PM' },
    { id: 'not_3', text: 'Daily Check-In: Calibrate your daily energy and routine plan', type: 'coach', time: '07:00 PM' },
    { id: 'not_4', text: 'Evening Routine: Wind down and disconnect screens', type: 'coach', time: '10:15 PM' }
  ]);

  // Service Worker registration + message handler
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => {
        console.warn('Service worker registration failed:', err);
      });

      const handleSwMessage = (event: MessageEvent) => {
        if (!event.data) return;
        const { type, taskId, targetTab } = event.data;
        if (type === 'NOTIFICATION_CLICKED') {
          setActiveTab(targetTab || 'dashboard');
        } else if (type === 'NOTIFICATION_ACTION_DONE' && taskId && data) {
          const todayStr = new Date().toISOString().split('T')[0];
          const updated = { ...data };
          const routine = updated.dailyRoutines?.[todayStr];
          if (routine) {
            const task = routine.tasks.find(t => t.id === taskId);
            if (task) {
              task.completed = true;
              task.missed = false;
              handleUpdateData(updated);
              awardXp(50, `Completed from notification: ${task.label}`);
            }
          }
        } else if (type === 'NOTIFICATION_ACTION_SNOOZE' && taskId && data) {
          const todayStr = new Date().toISOString().split('T')[0];
          const updated = { ...data };
          const routine = updated.dailyRoutines?.[todayStr];
          if (routine) {
            const task = routine.tasks.find(t => t.id === taskId);
            if (task) {
              task.snoozedUntil = new Date(Date.now() + 10 * 60 * 1000).toISOString();
              task.missed = false;
              handleUpdateData(updated);
              awardXp(5, `Snoozed: ${task.label} (+10m)`);
            }
          }
        }
      };

      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      return () => { navigator.serviceWorker.removeEventListener('message', handleSwMessage); };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Load user session + language
  useEffect(() => {
    const email = dbService.getActiveUserEmail();
    setSessionEmail(email);
    if (email) {
      const account = dbService.getCurrentUserAccount();
      if (account) {
        setData(account.data);
        setIsOnboarded(!!account.onboarding);
        setLang(getStoredLanguage(account.onboarding?.personal?.language));
      }
    } else {
      setData(null);
      setIsOnboarded(false);
    }
  }, [sessionEmail]);

  const handleUpdateData = (newData: LifeOSData) => {
    setData(newData);
    dbService.updateCurrentUserData(newData);
  };

  // Language change — updates React state immediately and persists to storage
  const handleLangChange = (newLang: Language) => {
    setLang(newLang);
    const account = dbService.getCurrentUserAccount();
    if (account?.onboarding) {
      account.onboarding.personal.language = newLang === 'ta' ? 'Tamil' : 'English';
      dbService.saveOnboarding(account.onboarding);
    }
  };

  const awardXp = (xpAwarded: number, message: string) => {
    if (!data) return;
    const updated = { ...data };
    let currentXp = updated.user.xp + xpAwarded;
    let currentLevel = updated.user.level;
    let levelUpOccurred = false;

    let xpNeeded = currentLevel * 200;
    while (currentXp >= xpNeeded) {
      currentXp -= xpNeeded;
      currentLevel += 1;
      xpNeeded = currentLevel * 200;
      levelUpOccurred = true;
    }
    updated.user.xp = currentXp;
    updated.user.level = currentLevel;

    const highestStreak = updated.habits.reduce((acc, h) => Math.max(acc, h.streak), 0);
    if (highestStreak >= 10 && !updated.user.badges.includes('consistency_10')) updated.user.badges.push('consistency_10');
    else if (highestStreak >= 3 && !updated.user.badges.includes('consistency_3')) updated.user.badges.push('consistency_3');

    const totalInc = updated.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const totalExp = updated.transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    if ((totalInc - totalExp) >= 15000 && !updated.user.badges.includes('finance_saver')) updated.user.badges.push('finance_saver');

    const highestSkill = updated.skills.reduce((acc, s) => Math.max(acc, s.level), 0);
    if (highestSkill >= 5 && !updated.user.badges.includes('learning_master')) updated.user.badges.push('learning_master');

    if (updated.goals.some(g => g.progress === 100) && !updated.user.badges.includes('goal_slayer')) updated.user.badges.push('goal_slayer');

    handleUpdateData(updated);
    setToast({ show: true, xp: xpAwarded, message });
    if (levelUpOccurred) { setLeveledUpTo(currentLevel); setShowLevelUp(true); }
  };

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const handleLogout = () => {
    dbService.logout();
    setSessionEmail(null);
    setData(null);
    setIsOnboarded(false);
    setActiveTab('dashboard');
  };

  const renderActivePage = () => {
    if (!data) return null;
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard data={data} setData={handleUpdateData} setActiveTab={setActiveTab} awardXp={awardXp} lang={lang} />;
      case 'habits':
        return <Habits data={data} setData={handleUpdateData} awardXp={awardXp} lang={lang} />;
      case 'tasks':
        return <Tasks data={data} setData={handleUpdateData} awardXp={awardXp} lang={lang} />;
      case 'subjects': {
        const isStudent = isStudentPersona(dbService.getCurrentUserAccount(), data);
        if (isStudent) {
          return <Subjects data={data} setData={handleUpdateData} awardXp={awardXp} lang={lang} setActiveTab={setActiveTab} />;
        }
        return <Dashboard data={data} setData={handleUpdateData} setActiveTab={setActiveTab} awardXp={awardXp} lang={lang} />;
      }
      case 'calendar':
        return <Calendar data={data} setData={handleUpdateData} awardXp={awardXp} lang={lang} />;
      case 'settings':
        return (
          <Settings
            data={data}
            setData={handleUpdateData}
            awardXp={awardXp}
            onLogout={handleLogout}
            lang={lang}
            onLangChange={handleLangChange}
            onReonboard={() => {
              const email = dbService.getActiveUserEmail();
              if (email) {
                const initial = getInitialData(email, data.user.name);
                dbService.resetUserData(email, initial);
                setData(initial);
                setIsOnboarded(false);
                setActiveTab('dashboard');
              }
            }}
          />
        );
      default:
        return <Dashboard data={data} setData={handleUpdateData} setActiveTab={setActiveTab} awardXp={awardXp} lang={lang} />;
    }
  };

  // ── Routing ──
  if (!sessionEmail) {
    return <Auth onAuthSuccess={() => setSessionEmail(dbService.getActiveUserEmail())} />;
  }
  if (sessionEmail && !isOnboarded) {
    return (
      <Onboarding
        onComplete={() => {
          setIsOnboarded(true);
          const account = dbService.getCurrentUserAccount();
          if (account) {
            setData(account.data);
            setLang(getStoredLanguage(account.onboarding?.personal?.language));
          }
        }}
      />
    );
  }
  if (!data) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
        <span>Loading parameters database...</span>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ position: 'relative' }}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={data.user} onLogout={handleLogout} lang={lang} />

      {/* Bell icon */}
      <button
        onClick={() => setShowNotifications(true)}
        style={{ position: 'fixed', top: '24px', right: '24px', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(17,19,31,0.65)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', cursor: 'pointer', zIndex: 90, transition: 'var(--transition)' }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
        className="pulse-glow-blue"
      >
        <Bell size={18} />
      </button>

      <main className="main-content">{renderActivePage()}</main>

      {/* Notifications drawer */}
      {showNotifications && (
        <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '360px', background: 'rgba(10,11,16,0.95)', borderLeft: '1px solid var(--border-color)', zIndex: 9999, padding: '32px 24px', backdropFilter: 'blur(20px)', animation: 'fadeIn 0.25s ease-out', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>Notification Console</h3>
            <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={18} /></button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto' }}>
            {notifications.map(n => (
              <div key={n.id} className="glass-card" style={{ padding: '12px 16px', border: '1px solid rgba(255,255,255,0.03)', borderLeft: `3px solid ${n.type === 'health' ? 'var(--danger)' : n.type === 'learning' ? 'var(--secondary)' : 'var(--primary)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-sub)', marginBottom: '4px' }}>
                  <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{n.type} ALERT</span>
                  <span>{n.time}</span>
                </div>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-main)', lineHeight: 1.4 }}>{n.text}</p>
              </div>
            ))}
          </div>
          <button onClick={() => { setNotifications([]); awardXp(10, "Cleared notification deck."); }} className="btn btn-secondary" style={{ width: '100%', padding: '10px' }}>
            Clear All Alerts
          </button>
        </div>
      )}

      {/* XP Toast */}
      {toast.show && (
        <div style={{ position: 'fixed', bottom: '24px', right: '24px', background: '#111322', border: '1px solid var(--border-color-hover)', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: 'var(--shadow-glow-blue)', zIndex: 9999, animation: 'fadeIn 0.25s ease-out' }}>
          <div style={{ background: 'var(--grad-primary)', color: '#fff', fontWeight: 'bold', padding: '6px 10px', borderRadius: '8px', fontSize: '0.85rem' }}>+{toast.xp} XP</div>
          <div style={{ fontSize: '0.85rem', fontWeight: '500' }}>{toast.message}</div>
        </div>
      )}

      {/* Level Up overlay */}
      {showLevelUp && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(10px)', zIndex: 10000, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', animation: 'fadeIn 0.4s ease-out' }}>
          <div className="glass-card pulse-glow-purple" style={{ width: '420px', textAlign: 'center', padding: '40px', border: '2px solid var(--secondary)' }}>
            <button onClick={() => setShowLevelUp(false)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(139,92,246,0.2)', border: '2px solid var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
              <Award size={40} color="var(--secondary)" />
            </div>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '8px' }}>LEVEL UP!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '24px' }}>Your digital twin neural networks have completed optimization routines.</p>
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>NEW LEVEL</span>
              <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--secondary)' }}>Level {leveledUpTo}</span>
            </div>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowLevelUp(false)}>Resume Synchronization</button>
          </div>
        </div>
      )}
    </div>
  );
};
export default App;
