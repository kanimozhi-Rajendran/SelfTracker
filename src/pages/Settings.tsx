import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, RefreshCw, Database, Key, LogOut, Bell, BellRing, Globe } from 'lucide-react';
import type { LifeOSData } from '../db/db';
import { dbService } from '../db/dbService';
import type { AIProvider } from '../db/dbService';
import { reminderService } from '../services/reminderService';
import { t } from '../i18n/i18n';
import type { Language } from '../i18n/i18n';

interface SettingsProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
  onLogout: () => void;
  onReonboard: () => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  data, setData, awardXp, onLogout, onReonboard, lang, onLangChange
}) => {
  const [name, setName] = useState(data.user.name);
  const [level, setLevel] = useState(data.user.level);
  const [xp, setXp] = useState(data.user.xp);
  const [aiProvider, setAiProvider] = useState<AIProvider>(() => dbService.getAiProvider());
  const [geminiKey, setGeminiKey] = useState<string>(dbService.getGeminiKey() || '');
  const [openAiKey, setOpenAiKey] = useState<string>(dbService.getOpenAiKey() || '');
  const [message, setMessage] = useState('');

  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(data.settings?.reminders?.enabled !== false);
  const [leadMinutes, setLeadMinutes] = useState<number>(data.settings?.reminders?.leadMinutes || 0);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(reminderService.getPermission());
  const [testNotifMsg, setTestNotifMsg] = useState('');

  // Local lang mirrors prop so we can apply changes immediately on click
  const [localLang, setLocalLang] = useState<Language>(lang);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: LifeOSData = { ...data };
    updated.user.name = name || 'User';
    updated.user.level = level;
    updated.user.xp = xp;
    if (!updated.settings) updated.settings = {};
    updated.settings.reminders = { enabled: remindersEnabled, leadMinutes, soundEnabled: true, permissionRequested: true };
    setData(updated);
    dbService.setAiProvider(aiProvider);
    dbService.setGeminiKey(geminiKey);
    dbService.setOpenAiKey(openAiKey);
    setMessage(t('settings.save_success', localLang));
    awardXp(50, 'Updated user settings and AI parameters');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleLangSwitch = (newLang: Language) => {
    setLocalLang(newLang);
    onLangChange(newLang); // applies immediately to whole app
  };

  const handleRequestPermission = async () => {
    const res = await reminderService.requestPermission();
    setPermissionStatus(res);
    if (res === 'granted') {
      reminderService.sendNotification('🔔 Notifications Enabled', { body: 'Real browser reminders are active for your scheduled tasks and habits.' });
      awardXp(25, 'Enabled real browser reminders!');
    }
  };

  const handleSendTestNotification = async () => {
    setTestNotifMsg(t('settings.test_firing', localLang));
    const success = await reminderService.sendNotification('⚡ LifeOS Test Reminder', { body: 'Real browser reminder test successful! Clicking here focuses your daily routine.' });
    setTestNotifMsg(success ? t('settings.test_success', localLang) : t('settings.test_fail', localLang));
    setTimeout(() => setTestNotifMsg(''), 4000);
  };

  const handleResetData = () => {
    if (window.confirm(t('settings.reset_confirm', localLang))) onReonboard();
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>{t('settings.page_title', lang)}</h1>
        <p style={{ color: 'var(--text-muted)' }}>{t('settings.page_sub', lang)}</p>
      </div>

      {message && (
        <div style={{ padding: '12px 16px', borderRadius: '12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--success)', marginBottom: '24px', fontSize: '0.9rem' }}>
          {message}
        </div>
      )}

      <div className="grid-2">
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Identity form */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SettingsIcon color="var(--secondary)" size={20} /> {t('settings.identity_title', lang)}
            </h3>
            <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('settings.name_label', lang)}</label>
                <input type="text" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }} value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('settings.level_label', lang)}</label>
                  <input type="number" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }} value={level} onChange={e => setLevel(parseInt(e.target.value) || 1)} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('settings.xp_label', lang)}</label>
                  <input type="number" style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }} value={xp} onChange={e => setXp(parseInt(e.target.value) || 0)} />
                </div>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Key size={16} color="var(--accent)" /> {t('settings.api_key_title', lang)}
                </h4>
                
                {/* Provider Selector */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                    {t('settings.ai_provider_label', lang)}
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setAiProvider('gemini')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: aiProvider === 'gemini' ? '#38bdf8' : 'var(--border-color)',
                        background: aiProvider === 'gemini' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                        color: '#fff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{t('settings.gemini_label', lang)}</span>
                        {aiProvider === 'gemini' && <span style={{ color: '#38bdf8', fontSize: '0.85rem' }}>✓</span>}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 500 }}>
                        {t('settings.gemini_badge', lang)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAiProvider('openai')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: aiProvider === 'openai' ? 'var(--secondary)' : 'var(--border-color)',
                        background: aiProvider === 'openai' ? 'rgba(139, 92, 246, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                        color: '#fff',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{t('settings.openai_label', lang)}</span>
                        {aiProvider === 'openai' && <span style={{ color: 'var(--secondary)', fontSize: '0.85rem' }}>✓</span>}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        gpt-4o-mini
                      </span>
                    </button>
                  </div>
                </div>

                {/* Gemini Key Input */}
                {aiProvider === 'gemini' && (
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                      Google Gemini API Key
                    </label>
                    <input
                      type="password"
                      placeholder={t('settings.gemini_key_placeholder', lang)}
                      style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', fontSize: '0.85rem' }}
                      value={geminiKey}
                      onChange={e => setGeminiKey(e.target.value)}
                    />
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.4' }}>
                      Get a free key at{' '}
                      <a
                        href="https://aistudio.google.com/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#38bdf8', textDecoration: 'underline' }}
                      >
                        aistudio.google.com/apikey
                      </a>
                      {' '}— no credit card required.
                    </p>
                  </div>
                )}

                {/* OpenAI Key Input */}
                {aiProvider === 'openai' && (
                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                      OpenAI API Key
                    </label>
                    <input
                      type="password"
                      placeholder={t('settings.api_key_placeholder', lang)}
                      style={{ width: '100%', padding: '10px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', fontSize: '0.85rem' }}
                      value={openAiKey}
                      onChange={e => setOpenAiKey(e.target.value)}
                    />
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.4' }}>
                      Get an API key at{' '}
                      <a
                        href="https://platform.openai.com/api-keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--secondary)', textDecoration: 'underline' }}
                      >
                        platform.openai.com/api-keys
                      </a>
                    </p>
                  </div>
                )}
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                <Save size={16} /> {t('settings.save_btn', lang)}
              </button>
            </form>
          </div>

          {/* Language preference — changes take effect immediately */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Globe color="var(--accent)" size={20} /> {t('settings.language_title', lang)}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>{t('settings.language_label', lang)}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {(['en', 'ta'] as const).map(lng => (
                <button key={lng} type="button" onClick={() => handleLangSwitch(lng)}
                  style={{ padding: '14px', borderRadius: '10px', border: '1px solid', borderColor: localLang === lng ? 'var(--secondary)' : 'var(--border-color)', background: localLang === lng ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.02)', cursor: 'pointer', color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>
                  {lng === 'ta' ? t('settings.language_tamil', lang) : t('settings.language_english', lang)}
                  {localLang === lng && <span style={{ marginLeft: '8px', color: 'var(--secondary)' }}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Reminders card */}
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BellRing color="var(--primary)" size={20} /> {t('settings.reminders_title', lang)}
              </h3>
              <span className={`pill ${permissionStatus === 'granted' ? 'pill-health' : 'pill-wellness'}`} style={{ textTransform: 'uppercase' }}>{permissionStatus}</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>{t('settings.reminders_sub', lang)}</p>

            {/* Request permission when status is 'default' */}
            {permissionStatus === 'default' && (
              <div style={{ marginBottom: '16px', padding: '12px', borderRadius: '10px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)' }}>
                <strong style={{ fontSize: '0.85rem', display: 'block', color: 'var(--secondary)', marginBottom: '4px' }}>{t('settings.permission_required', lang)}</strong>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>{t('settings.permission_desc', lang)}</p>
                <button type="button" onClick={handleRequestPermission} className="btn btn-primary" style={{ width: '100%', padding: '8px 12px', fontSize: '0.8rem' }}>
                  <Bell size={14} /> {t('settings.request_permission_btn', lang)}
                </button>
              </div>
            )}

            {/* Permission denied — show informative message, hide all controls */}
            {permissionStatus === 'denied' && (
              <div style={{ marginBottom: '16px', padding: '12px', borderRadius: '10px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <p style={{ fontSize: '0.8rem', color: '#fca5a5' }}>{t('settings.permission_denied_msg', lang)}</p>
              </div>
            )}

            {/* Controls only shown when permission is granted */}
            {permissionStatus === 'granted' && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div>
                      <strong style={{ fontSize: '0.85rem', display: 'block' }}>{t('settings.enable_reminders_label', lang)}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('settings.enable_reminders_sub', lang)}</span>
                    </div>
                    <input type="checkbox" checked={remindersEnabled} onChange={e => setRemindersEnabled(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: 'var(--secondary)', cursor: 'pointer' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{t('settings.timing_label', lang)}</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                      {[{ val: 0, key: 'settings.at_time' }, { val: 5, key: 'settings.5m_before' }, { val: 10, key: 'settings.10m_before' }].map(opt => (
                        <button key={opt.val} type="button" onClick={() => setLeadMinutes(opt.val)} className="btn"
                          style={{ padding: '6px', fontSize: '0.75rem', background: leadMinutes === opt.val ? 'var(--secondary)' : 'rgba(255,255,255,0.02)', color: '#fff', border: leadMinutes === opt.val ? '1px solid var(--secondary)' : '1px solid var(--border-color)' }}>
                          {t(opt.key, lang)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <button type="button" onClick={handleSendTestNotification} className="btn btn-secondary" style={{ width: '100%', padding: '10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Bell size={14} /> {t('settings.test_notif_btn', lang)}
                  </button>
                  {testNotifMsg && <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', textAlign: 'center' }}>{testNotifMsg}</span>}
                </div>
              </>
            )}
          </div>

          {/* DB control */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Database color="var(--accent)" size={20} /> {t('settings.db_title', lang)}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', lineHeight: '1.4' }}>{t('settings.db_sub', lang)}</p>
            <button className="btn btn-danger" style={{ width: '100%' }} onClick={handleResetData}>
              <RefreshCw size={16} /> {t('settings.reset_btn', lang)}
            </button>
          </div>

          {/* Session */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <LogOut color="var(--danger)" size={20} /> {t('settings.session_title', lang)}
            </h3>
            <button className="btn btn-secondary" style={{ width: '100%', borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5' }} onClick={onLogout}>
              <LogOut size={16} /> {t('settings.logout_btn', lang)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Settings;
