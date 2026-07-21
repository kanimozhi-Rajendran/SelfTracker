import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, RefreshCw, Database, Cloud, Key, LogOut } from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { getInitialData } from '../db/db';
import { dbService } from '../db/dbService';

interface SettingsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
  onLogout: () => void;
  onReonboard: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ data, setData, awardXp, onLogout, onReonboard }) => {
  const [name, setName] = useState(data.user.name);
  const [level, setLevel] = useState(data.user.level);
  const [xp, setXp] = useState(data.user.xp);
  const [openAiKey, setOpenAiKey] = useState<string>(dbService.getOpenAiKey() || '');
  const [message, setMessage] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...data };
    updated.user.name = name || 'Kanimozhi';
    updated.user.level = level;
    updated.user.xp = xp;

    // Save data and key
    setData(updated);
    dbService.setOpenAiKey(openAiKey);

    setMessage('✅ System configuration vectors saved successfully!');
    awardXp(50, 'Updated user settings and model parameters');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to reset all parameters to default values? This will erase your current habit streaks and trigger re-onboarding.")) {
      onReonboard();
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>System Settings</h1>
        <p style={{ color: 'var(--text-muted)' }}>Configure digital twin parameters, backup vectors, API credentials, and database controls.</p>
      </div>

      {message && (
        <div style={{ padding: '12px 16px', borderRadius: '12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--success)', marginBottom: '24px', fontSize: '0.9rem' }}>
          {message}
        </div>
      )}

      <div className="grid-2">
        {/* Profile config Form */}
        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SettingsIcon color="var(--secondary)" size={20} /> Identity Settings
          </h3>

          <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Digital Twin Name</label>
              <input 
                type="text" 
                style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Twin Level</label>
                <input 
                  type="number" 
                  style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  value={level}
                  onChange={(e) => setLevel(parseInt(e.target.value) || 1)}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Current XP</label>
                <input 
                  type="number" 
                  style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  value={xp}
                  onChange={(e) => setXp(parseInt(e.target.value) || 0)}
                />
              </div>
            </div>

            {/* OpenAI API Key Manager */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '4px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Key size={16} color="var(--accent)" /> OpenAI API Key Credential
              </h4>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px', lineHeight: '1.4' }}>
                Connect your OpenAI keys to enable real quiz questions, coaching diagnostics, and diet analysis scans.
              </p>
              <input
                type="password"
                placeholder="sk-..."
                style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', fontSize: '0.9rem' }}
                value={openAiKey}
                onChange={e => setOpenAiKey(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
              <Save size={16} /> Save Configurations
            </button>
          </form>
        </div>

        {/* Database Controls & Session Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Database Control */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database color="var(--accent)" size={20} /> Local Database Controls
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
              All LifeOS parameter matrices are persisted locally in your browser's IndexedDB/LocalStorage sandbox.
            </p>
            <button className="btn btn-danger" style={{ width: '100%' }} onClick={handleResetData}>
              <RefreshCw size={16} /> Force Database Mock Reset
            </button>
          </div>

          {/* Session Manager */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LogOut color="var(--danger)" size={20} /> Exit Portal Session
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>
              Sign out from the current system session. This closes data locks on your local digital twin parameters.
            </p>
            <button className="btn btn-secondary" style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.4)', color: '#fca5a5' }} onClick={onLogout}>
              <LogOut size={16} /> Close LifeOS Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Settings;
