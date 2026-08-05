import React, { useState, useEffect } from 'react';
import { dbService } from './db/dbService';
import { getInitialData } from './db/db';
import type { LifeOSData } from './db/db';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import LifeScore from './pages/LifeScore';
import Habits from './pages/Habits';
import Goals from './pages/Goals';
import Health from './pages/Health';
import Finance from './pages/Finance';
import Learning from './pages/Learning';
import Journal from './pages/Journal';
import AICoach from './pages/AICoach';
import KnowledgeGraph from './pages/KnowledgeGraph';
import FutureSimulator from './pages/FutureSimulator';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';

// New Pages
import Calendar from './pages/Calendar';
import Tasks from './pages/Tasks';
import Notes from './pages/Notes';
import Documents from './pages/Documents';
import Career from './pages/Career';
import Community from './pages/Community';

import { Award, X, Bell } from 'lucide-react';

export const App: React.FC = () => {
  const [sessionEmail, setSessionEmail] = useState<string | null>(dbService.getActiveUserEmail());
  const [isOnboarded, setIsOnboarded] = useState<boolean>(false);
  const [data, setData] = useState<LifeOSData | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  
  // XP Toast notification system
  const [toast, setToast] = useState<{ show: boolean; xp: number; message: string }>({
    show: false,
    xp: 0,
    message: ''
  });

  // Level Up Modal trigger
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [leveledUpTo, setLeveledUpTo] = useState(0);

  // Notification drawer trigger
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 'not_1', text: 'Pill Reminder: Take Multivitamin', type: 'health', time: '08:30 PM' },
    { id: 'not_2', text: 'Exam Alert: Leetcode DSA Recursion today', type: 'learning', time: '03:00 PM' },
    { id: 'not_3', text: 'Bill Reminder: LifeOS premium $12 renewal due in 3 days', type: 'finance', time: 'Tomorrow' },
    { id: 'not_4', text: 'AI optimization tip: Turn off blue light screens at 10:15 PM', type: 'coach', time: '10:15 PM' }
  ]);

  // Sync state with active user session
  useEffect(() => {
    const email = dbService.getActiveUserEmail();
    setSessionEmail(email);
    if (email) {
      const account = dbService.getCurrentUserAccount();
      if (account) {
        setData(account.data);
        setIsOnboarded(!!account.onboarding);
      }
    } else {
      setData(null);
      setIsOnboarded(false);
    }
  }, [sessionEmail]);

  // Sync data whenever it changes
  const handleUpdateData = (newData: LifeOSData) => {
    setData(newData);
    dbService.updateCurrentUserData(newData);
  };

  // Global function to award XP
  const awardXp = (xpAwarded: number, message: string) => {
    if (!data) return;
    const updated = { ...data };
    let currentXp = updated.user.xp + xpAwarded;
    let currentLevel = updated.user.level;
    let levelUpOccurred = false;

    // Check level up threshold
    let xpNeeded = currentLevel * 200;
    while (currentXp >= xpNeeded) {
      currentXp -= xpNeeded;
      currentLevel += 1;
      xpNeeded = currentLevel * 200;
      levelUpOccurred = true;
    }

    updated.user.xp = currentXp;
    updated.user.level = currentLevel;

    // Award badges automatically based on streaks / achievements if met
    const highestStreak = updated.habits.reduce((acc, h) => Math.max(acc, h.streak), 0);
    if (highestStreak >= 10 && !updated.user.badges.includes('consistency_10')) {
      updated.user.badges.push('consistency_10');
    } else if (highestStreak >= 3 && !updated.user.badges.includes('consistency_3')) {
      updated.user.badges.push('consistency_3');
    }

    const totalInc = updated.transactions.filter(t => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const totalExp = updated.transactions.filter(t => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    if ((totalInc - totalExp) >= 15000 && !updated.user.badges.includes('finance_saver')) {
      updated.user.badges.push('finance_saver');
    }

    const highestSkill = updated.skills.reduce((acc, s) => Math.max(acc, s.level), 0);
    if (highestSkill >= 5 && !updated.user.badges.includes('learning_master')) {
      updated.user.badges.push('learning_master');
    }

    const goalCompleted = updated.goals.some(g => g.progress === 100);
    if (goalCompleted && !updated.user.badges.includes('goal_slayer')) {
      updated.user.badges.push('goal_slayer');
    }

    handleUpdateData(updated);

    // Show floating toast
    setToast({
      show: true,
      xp: xpAwarded,
      message
    });

    if (levelUpOccurred) {
      setLeveledUpTo(currentLevel);
      setShowLevelUp(true);
    }
  };

  // Close toast automatically after 3 seconds
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        setToast(prev => ({ ...prev, show: false }));
      }, 3000);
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

  // Page switcher
  const renderActivePage = () => {
    if (!data) return null;
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard data={data} setData={handleUpdateData} setActiveTab={setActiveTab} awardXp={awardXp} />;
      case 'calendar':
        return <Calendar data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'tasks':
        return <Tasks data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'notes':
        return <Notes data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'documents':
        return <Documents data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'career':
        return <Career data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'community':
        return <Community data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'lifescore':
        return <LifeScore data={data} />;
      case 'habits':
        return <Habits data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'goals':
        return <Goals data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'health':
        return <Health data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'finance':
        return <Finance data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'learning':
        return <Learning data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'journal':
        return <Journal data={data} setData={handleUpdateData} awardXp={awardXp} />;
      case 'coach':
        return <AICoach data={data} awardXp={awardXp} />;
      case 'graph':
        return <KnowledgeGraph data={data} />;
      case 'simulator':
        return <FutureSimulator />;
      case 'analytics':
        return <Analytics data={data} />;
      case 'settings':
        return (
          <Settings 
            data={data} 
            setData={handleUpdateData} 
            awardXp={awardXp} 
            onLogout={handleLogout}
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
        return <Dashboard data={data} setData={handleUpdateData} setActiveTab={setActiveTab} awardXp={awardXp} />;
    }
  };

  // Routing checks
  if (!sessionEmail) {
    return <Auth onAuthSuccess={() => setSessionEmail(dbService.getActiveUserEmail())} />;
  }

  if (sessionEmail && !isOnboarded) {
    return (
      <Onboarding 
        onComplete={() => {
          setIsOnboarded(true);
          const account = dbService.getCurrentUserAccount();
          if (account) setData(account.data);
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
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={data.user} onLogout={handleLogout} />

      {/* Bell Notification trigger at top corner */}
      <button 
        onClick={() => setShowNotifications(true)}
        style={{
          position: 'fixed', top: '24px', right: '24px',
          width: '40px', height: '40px', borderRadius: '50%',
          background: 'rgba(17, 19, 31, 0.65)', border: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', cursor: 'pointer', zIndex: 90, transition: 'var(--transition)'
        }}
        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
        className="pulse-glow-blue"
      >
        <Bell size={18} />
      </button>

      {/* Main Content Area */}
      <main className="main-content">
        {renderActivePage()}
      </main>

      {/* Notifications Drawer panel */}
      {showNotifications && (
        <div style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, width: '360px',
          background: 'rgba(10, 11, 16, 0.95)', borderLeft: '1px solid var(--border-color)',
          zIndex: 9999, padding: '32px 24px', backdropFilter: 'blur(20px)',
          animation: 'fadeIn 0.25s ease-out', display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>Notification Console</h3>
            <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, overflowY: 'auto' }}>
            {notifications.map(n => (
              <div 
                key={n.id} 
                className="glass-card" 
                style={{
                  padding: '12px 16px', border: '1px solid rgba(255,255,255,0.03)',
                  borderLeft: `3px solid ${n.type === 'health' ? 'var(--danger)' : n.type === 'learning' ? 'var(--secondary)' : 'var(--primary)'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-sub)', marginBottom: '4px' }}>
                  <span style={{ textTransform: 'uppercase', fontWeight: 600 }}>{n.type} ALERT</span>
                  <span>{n.time}</span>
                </div>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-main)', lineHeight: 1.4 }}>{n.text}</p>
              </div>
            ))}
          </div>

          <button 
            onClick={() => { setNotifications([]); awardXp(10, "Cleared notification deck."); }}
            className="btn btn-secondary" 
            style={{ width: '100%', padding: '10px' }}
          >
            Clear All Alerts
          </button>
        </div>
      )}

      {/* Floating XP Toaster Notification */}
      {toast.show && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          background: '#111322',
          border: '1px solid var(--border-color-hover)',
          borderRadius: '12px',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: 'var(--shadow-glow-blue)',
          zIndex: 9999,
          animation: 'fadeIn 0.25s ease-out'
        }}>
          <div style={{
            background: 'var(--grad-primary)',
            color: '#fff',
            fontWeight: 'bold',
            padding: '6px 10px',
            borderRadius: '8px',
            fontSize: '0.85rem'
          }}>
            +{toast.xp} XP
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: '500' }}>
            {toast.message}
          </div>
        </div>
      )}

      {/* Level Up Splash Animation Overlay */}
      {showLevelUp && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)',
          backdropFilter: 'blur(10px)',
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          animation: 'fadeIn 0.4s ease-out'
        }}>
          <div className="glass-card pulse-glow-purple" style={{ 
            width: '420px', 
            textAlign: 'center', 
            padding: '40px',
            border: '2px solid var(--secondary)'
          }}>
            <button 
              onClick={() => setShowLevelUp(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'rgba(139,92,246,0.2)',
              border: '2px solid var(--secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <Award size={40} color="var(--secondary)" />
            </div>

            <h2 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '8px' }}>LEVEL UP!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '24px' }}>
              Your digital twin neural networks have completed optimization routines.
            </p>

            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-color)',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '24px'
            }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>NEW LEVEL</span>
              <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--secondary)' }}>Level {leveledUpTo}</span>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              onClick={() => setShowLevelUp(false)}
            >
              Resume Synchronization
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default App;
