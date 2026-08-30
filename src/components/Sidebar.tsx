import React from 'react';
import { LayoutDashboard, Activity, Calendar, ListTodo, Settings as SettingsIcon, LogOut, Brain, GraduationCap } from 'lucide-react';
import type { UserProfile } from '../db/db';
import { BADGES } from '../db/db';
import { dbService, isStudentPersona } from '../db/dbService';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile;
  onLogout: () => void;
  lang: Language;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout, lang }) => {
  const currentAccount = dbService.getCurrentUserAccount();
  const isStudent = isStudentPersona(currentAccount, user ? { user } as any : null);

  const coreMenuItems = [
    { id: 'dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
    ...(isStudent ? [{ id: 'subjects', labelKey: 'nav.subjects', icon: GraduationCap }] : []),
    { id: 'habits',    labelKey: 'nav.habits',    icon: Activity },
    { id: 'tasks',     labelKey: 'nav.tasks',     icon: ListTodo },
    { id: 'calendar',  labelKey: 'nav.calendar',  icon: Calendar },
    { id: 'settings',  labelKey: 'nav.settings',  icon: SettingsIcon },
  ];

  const xpNeeded = user.level * 200;
  const xpPercent = Math.min(100, Math.round((user.xp / xpNeeded) * 100));
  const isDemoAccount = user.userId?.toLowerCase() === 'kanimozhi.twin@gmail.com' || user.name.toLowerCase().includes('demo');

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Brain size={26} color="#8b5cf6" />
          <span>LifeOS Self-Tracker</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {coreMenuItems.map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} type="button" onClick={() => setActiveTab(item.id)}
              className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
              style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer' }}>
              <Icon size={18} />
              <span>{t(item.labelKey, lang)}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-user">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold', color: '#fff', textTransform: 'uppercase', boxShadow: '0 0 10px rgba(139,92,246,0.4)' }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: '600' }}>{user.name}</h4>
              {isDemoAccount && (
                <span style={{ fontSize: '0.65rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(139,92,246,0.25)', color: '#c4b5fd', fontWeight: 700 }}>
                  {t('sidebar.demo_badge', lang)}
                </span>
              )}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Level {user.level} Tracker</span>
          </div>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <span>XP: {user.xp} / {xpNeeded}</span>
            <span>{xpPercent}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${xpPercent}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '3px' }} />
          </div>
        </div>

        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Badges</span>
          <div className="user-badge-grid">
            {BADGES.map(b => {
              const isUnlocked = user.badges.includes(b.id);
              return (
                <div key={b.id} className="badge-micro"
                  style={{ opacity: isUnlocked ? 1 : 0.25, filter: isUnlocked ? 'none' : 'grayscale(1)' }}
                  title={`${b.label}: ${b.description} ${isUnlocked ? '(Unlocked)' : '(Locked)'}`}>
                  {b.icon}
                </div>
              );
            })}
          </div>
        </div>

        <button type="button" onClick={e => { e.preventDefault(); onLogout(); }}
          style={{ width: '100%', padding: '10px', borderRadius: '8px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: '0.85rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '16px', transition: 'all 0.15s ease' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
          <LogOut size={14} />
          <span>{t('sidebar.logout_btn', lang)}</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
