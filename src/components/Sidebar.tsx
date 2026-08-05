import React from 'react';
import { 
  LayoutDashboard, 
  Percent, 
  Activity, 
  Target, 
  Heart, 
  Coins, 
  GraduationCap, 
  BookOpen, 
  Compass, 
  Brain, 
  Calendar, 
  ListTodo, 
  FileText, 
  FolderOpen, 
  Briefcase, 
  Users, 
  BarChart3, 
  Settings as SettingsIcon,
  Flame,
  Award,
  LogOut
} from 'lucide-react';
import type { UserProfile } from '../db/db';
import { BADGES } from '../db/db';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, user, onLogout }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'tasks', label: 'Tasks', icon: ListTodo },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'documents', label: 'Documents', icon: FolderOpen },
    { id: 'career', label: 'Career Hub', icon: Briefcase },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'lifescore', label: 'Life Score', icon: Percent },
    { id: 'habits', label: 'Habits', icon: Activity },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'health', label: 'Health', icon: Heart },
    { id: 'finance', label: 'Finance', icon: Coins },
    { id: 'learning', label: 'Learning Hub', icon: GraduationCap },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'coach', label: 'AI Coach', icon: Compass },
    { id: 'graph', label: 'Knowledge Graph', icon: Brain },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const xpNeeded = user.level * 200; // e.g. Level 4 needs 800 XP
  const xpPercent = Math.min(100, Math.round((user.xp / xpNeeded) * 100));

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Brain size={26} color="#8b5cf6" />
          <span>LifeOS v1.0</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
              style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%' }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-user">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem',
            fontWeight: 'bold',
            color: '#fff',
            textTransform: 'uppercase',
            boxShadow: '0 0 10px rgba(139, 92, 246, 0.4)'
          }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: '600' }}>{user.name}</h4>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Digital Twin Level {user.level}</span>
          </div>
        </div>

        {/* Level progress bar */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <span>XP: {user.xp} / {xpNeeded}</span>
            <span>{xpPercent}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${xpPercent}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '3px' }}></div>
          </div>
        </div>

        {/* User Badges */}
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Unlocked Badges</span>
          <div className="user-badge-grid">
            {BADGES.map((b) => {
              const isUnlocked = user.badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className="badge-micro"
                  style={{ opacity: isUnlocked ? 1 : 0.25, filter: isUnlocked ? 'none' : 'grayscale(1)' }}
                  title={`${b.label}: ${b.description} ${isUnlocked ? '(Unlocked)' : '(Locked)'}`}
                >
                  {b.icon}
                </div>
              );
            })}
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={onLogout}
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: '8px',
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: '#fca5a5',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '16px',
            transition: 'var(--transition)'
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)'}
        >
          <LogOut size={14} />
          <span>Exit System Session</span>
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
