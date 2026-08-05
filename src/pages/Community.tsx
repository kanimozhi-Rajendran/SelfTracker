import React, { useState } from 'react';
import { 
  Users, 
  MessageSquare, 
  Trophy, 
  Award, 
  Plus, 
  CheckCircle, 
  Flame, 
  ChevronRight,
  TrendingUp,
  Brain
} from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { BADGES } from '../db/db';

interface CommunityProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface GroupItem {
  id: string;
  name: string;
  category: string;
  members: number;
  description: string;
}

interface LeaderboardUser {
  rank: number;
  name: string;
  role: string;
  level: number;
  xp: number;
  isSelf: boolean;
}

export const Community: React.FC<CommunityProps> = ({ data, setData, awardXp }) => {
  const [activeSubTab, setActiveSubTab] = useState<'discuss' | 'leader' | 'achieve'>('discuss');

  // Initial mock study groups
  const [groups, setGroups] = useState<GroupItem[]>([
    { id: 'g_1', name: 'Advanced System Design cohort', category: 'Engineering', members: 42, description: 'Weekly reviews on caching topologies, load distribution, and CDN grids.' },
    { id: 'g_2', name: 'Leetcode Algorithms Daily Sprint', category: 'Algorithms', members: 128, description: 'Solving 3 Leetcode Medium/Hard questions daily. Streak tracking active.' },
    { id: 'g_3', name: 'Mindfulness & Stoic journaling loop', category: 'Wellness', members: 84, description: 'Reflecting on Marcus Aurelius and logging daily check-in matrices.' },
    { id: 'g_4', name: 'Index assets & passive savings vault', category: 'Finance', members: 56, description: 'Discussions on mutual funds, compound yield, and ledger budgets.' }
  ]);

  const [showAddGroup, setShowAddGroup] = useState(false);
  const [gName, setGName] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gCat, setGCat] = useState('Engineering');

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gName.trim()) return;

    const newGrp: GroupItem = {
      id: `g_${Date.now()}`,
      name: gName,
      category: gCat,
      members: 1,
      description: gDesc
    };

    setGroups(prev => [...prev, newGrp]);
    setShowAddGroup(false);
    setGName('');
    setGDesc('');
    awardXp(30, `Established study cohort: ${gName}`);
  };

  // Mock global leaderboard
  const leaderboard: LeaderboardUser[] = [
    { rank: 1, name: 'Alex Mercer', role: 'Entrepreneur', level: 12, xp: 2400, isSelf: false },
    { rank: 2, name: 'Sophia Patel', role: 'Homemaker', level: 9, xp: 1800, isSelf: false },
    { rank: 3, name: data.user.name, role: data.user.role || 'Working Professional', level: data.user.level, xp: data.user.xp, isSelf: true },
    { rank: 4, name: 'Liam Vance', role: 'College Student', level: 4, xp: 800, isSelf: false },
    { rank: 5, name: 'Elena Rostova', role: 'Senior Citizen', level: 3, xp: 600, isSelf: false }
  ].sort((a,b) => (b.level * 200 + b.xp) - (a.level * 200 + a.xp))
   .map((user, idx) => ({ ...user, rank: idx + 1 }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Community Forums</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Collaborate in study cohorts, challenge other twins, and scale achievements leaderboard
          </p>
        </div>

        {/* Sub-tab selection */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <button 
            onClick={() => setActiveSubTab('discuss')}
            style={{ background: activeSubTab === 'discuss' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Study Groups
          </button>
          <button 
            onClick={() => setActiveSubTab('leader')}
            style={{ background: activeSubTab === 'leader' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Leaderboard
          </button>
          <button 
            onClick={() => setActiveSubTab('achieve')}
            style={{ background: activeSubTab === 'achieve' ? 'rgba(255,255,255,0.06)' : 'none', border: 'none', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
          >
            Achievements
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 1. DISCUSSIONS & COHORTS */}
      {/* ======================================================== */}
      {activeSubTab === 'discuss' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-title)' }}>Active Study Cohorts</h3>
            <button 
              onClick={() => setShowAddGroup(true)}
              className="btn btn-primary hover-lift"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', fontSize: '0.8rem' }}
            >
              <Plus size={14} /> Establish Cohort
            </button>
          </div>

          <div className="grid-2">
            {groups.map(group => (
              <div 
                key={group.id} 
                className="glass-card hover-lift" 
                style={{
                  padding: '20px', border: '1px solid rgba(255,255,255,0.03)',
                  display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span className="pill pill-learning" style={{ fontSize: '0.65rem' }}>{group.category}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{group.members} Members active</span>
                  </div>
                  <h4 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{group.name}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>{group.description}</p>
                </div>

                <button 
                  onClick={() => awardXp(20, `Joined study cohort: ${group.name}`)}
                  className="btn btn-secondary" 
                  style={{ width: '100%', padding: '8px', marginTop: '16px', fontSize: '0.8rem' }}
                >
                  Synchronize with cohort
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. GLOBAL LEADERBOARD */}
      {/* ======================================================== */}
      {activeSubTab === 'leader' && (
        <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Global Ranking Ledger</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {leaderboard.map(user => (
              <div 
                key={user.rank} 
                className="glass-panel" 
                style={{
                  padding: '14px 20px', border: '1px solid',
                  borderColor: user.isSelf ? 'var(--secondary)' : 'rgba(255,255,255,0.03)',
                  background: user.isSelf ? 'rgba(139,92,246,0.08)' : 'rgba(255,255,255,0.01)',
                  borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: user.rank === 1 ? 'var(--warning)' : user.rank === 2 ? '#94a3b8' : 'rgba(255,255,255,0.05)',
                    color: user.rank <= 2 ? '#111' : '#fff', fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem'
                  }}>
                    {user.rank}
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{user.name} {user.isSelf && '(You)'}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'capitalize' }}>Role: {user.role.replace('_',' ')}</span>
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 700 }}>Level {user.level}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textAlign: 'right' }}>{user.xp} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. ACHIEVEMENTS & BADGES */}
      {/* ======================================================== */}
      {activeSubTab === 'achieve' && (
        <div className="glass-card" style={{ padding: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px' }}>Unlocked System Achievements</h3>
          
          <div className="grid-2">
            {BADGES.map(badge => {
              const isUnlocked = data.user.badges.includes(badge.id);
              return (
                <div 
                  key={badge.id}
                  className="glass-panel" 
                  style={{
                    padding: '20px', border: '1px solid rgba(255,255,255,0.03)', borderRadius: '12px',
                    display: 'flex', alignItems: 'center', gap: '16px',
                    opacity: isUnlocked ? 1 : 0.4, filter: isUnlocked ? 'none' : 'grayscale(1)'
                  }}
                >
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: isUnlocked ? 'rgba(139,92,246,0.1)' : 'rgba(255,255,255,0.03)',
                    border: isUnlocked ? '1px solid rgba(139,92,246,0.2)' : '1px solid rgba(255,255,255,0.05)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem'
                  }}>
                    {badge.icon}
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.9rem', display: 'block' }}>{badge.label}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{badge.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Study Group Modal */}
      {showAddGroup && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)', backdropFilter: 'blur(8px)',
          zIndex: 10000, display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '24px'
        }}>
          <div className="glass-card glow-violet" style={{ width: '420px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '20px' }}>Establish Study Cohort</h3>
            
            <form onSubmit={handleCreateGroupSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="label-text">Cohort Name</label>
                <input 
                  type="text" 
                  value={gName} 
                  onChange={e => setGName(e.target.value)} 
                  placeholder="e.g. Distributed Database Research"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label-text">Category</label>
                <select 
                  value={gCat} 
                  onChange={e => setGCat(e.target.value)} 
                  className="input-field"
                  style={{ background: 'rgba(17,19,31,0.9)' }}
                >
                  <option value="Engineering">Software Engineering</option>
                  <option value="Algorithms">Data Structures & Algo</option>
                  <option value="Finance">Financial Audit</option>
                  <option value="Wellness">Mindfulness Wellness</option>
                </select>
              </div>

              <div>
                <label className="label-text">Description</label>
                <textarea 
                  value={gDesc} 
                  onChange={e => setGDesc(e.target.value)} 
                  placeholder="Define study parameters..."
                  style={{ width: '100%', height: '70px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none', outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Establish Cohort
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowAddGroup(false)} 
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

export default Community;
