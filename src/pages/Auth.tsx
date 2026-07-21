import React, { useState } from 'react';
import { dbService } from '../db/dbService';
import { ShieldCheck, Mail, Lock, User, ArrowRight, KeyRound } from 'lucide-react';

interface AuthProps {
  onAuthSuccess: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMsg('');

    if (isForgotPassword) {
      if (!email || !password) {
        setError('Please fill in all fields.');
        return;
      }
      const success = dbService.resetPassword(email, password);
      if (success) {
        setMsg('Password updated successfully! You can now log in.');
        setIsForgotPassword(false);
        setPassword('');
      } else {
        setError('Email not found in database.');
      }
      return;
    }

    if (isSignUp) {
      if (!email || !password || !name || !confirmPassword) {
        setError('Please fill in all fields.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const res = dbService.signUp(email, name, password);
      if (res.success) {
        onAuthSuccess();
      } else {
        setError(res.error || 'Signup failed.');
      }
    } else {
      if (!email || !password) {
        setError('Please fill in all fields.');
        return;
      }
      const res = dbService.login(email, password);
      if (res.success) {
        onAuthSuccess();
      } else {
        setError(res.error || 'Login failed.');
      }
    }
  };

  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const handleGoogleLogin = (googleEmail: string, googleName: string) => {
    const res = dbService.googleLogin(googleEmail, googleName);
    if (res.success) {
      onAuthSuccess();
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Visual background details */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '20%',
        width: '300px',
        height: '300px',
        background: 'rgba(59, 130, 246, 0.1)',
        filter: 'blur(100px)',
        borderRadius: '50%',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '20%',
        width: '300px',
        height: '300px',
        background: 'rgba(139, 92, 246, 0.1)',
        filter: 'blur(100px)',
        borderRadius: '50%',
        pointerEvents: 'none'
      }} />

      <div className="glass-card pulse-glow-purple" style={{
        width: '100%',
        maxWidth: '440px',
        padding: '40px',
        border: '1px solid var(--border-color-hover)',
        background: 'rgba(17, 19, 31, 0.75)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px'
      }}>
        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '16px',
            background: 'var(--grad-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: 'var(--shadow-glow)'
          }}>
            <ShieldCheck size={32} color="#fff" />
          </div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '6px', letterSpacing: '-0.02em' }}>LifeOS Portal</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {isForgotPassword 
              ? 'Reset security keys' 
              : isSignUp 
                ? 'Synthesize new Digital Twin core' 
                : 'Authenticate and synchronize LifeOS parameters'
            }
          </p>
        </div>

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--danger)',
            padding: '12px 16px',
            borderRadius: '12px',
            color: '#fca5a5',
            fontSize: '0.85rem',
            marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        {msg && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid var(--success)',
            padding: '12px 16px',
            borderRadius: '12px',
            color: '#a7f3d0',
            fontSize: '0.85rem',
            marginBottom: '20px'
          }}>
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {isSignUp && !isForgotPassword && (
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-sub)' }} />
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 48px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'var(--transition)'
                }}
                className="input-field"
              />
            </div>
          )}

          <div style={{ position: 'relative' }}>
            <Mail size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-sub)' }} />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 16px 12px 48px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '0.9rem',
                outline: 'none',
                transition: 'var(--transition)'
              }}
              className="input-field"
            />
          </div>

          {!isForgotPassword && (
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-sub)' }} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 48px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'var(--transition)'
                }}
                className="input-field"
              />
            </div>
          )}

          {isSignUp && !isForgotPassword && (
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-sub)' }} />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 48px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'var(--transition)'
                }}
                className="input-field"
              />
            </div>
          )}

          {isForgotPassword && (
            <div style={{ position: 'relative' }}>
              <KeyRound size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-sub)' }} />
              <input
                type="password"
                placeholder="New Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px 12px 48px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  outline: 'none',
                  transition: 'var(--transition)'
                }}
                className="input-field"
              />
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '8px'
            }}
          >
            {isForgotPassword 
              ? 'Reset Password' 
              : isSignUp 
                ? 'Initialize Core Account' 
                : 'Authenticate Systems'
            }
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Separator */}
        {!isForgotPassword && (
          <>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              margin: '24px 0',
              color: 'var(--text-sub)',
              fontSize: '0.8rem'
            }}>
              <hr style={{ flex: 1, borderColor: 'rgba(255,255,255,0.05)' }} />
              <span style={{ padding: '0 12px' }}>OR</span>
              <hr style={{ flex: 1, borderColor: 'rgba(255,255,255,0.05)' }} />
            </div>

            {/* Google OAuth Login Bypass */}
            <button
              onClick={() => setShowGoogleChooser(true)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-color)',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'var(--transition)'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-3.3-4.53-6.16-4.53z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Sign in with Google Account
            </button>
          </>
        )}

        {/* Footer switches */}
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem' }}>
          {isForgotPassword ? (
            <a href="#" onClick={(e) => { e.preventDefault(); setIsForgotPassword(false); setError(''); }} style={{ color: 'var(--primary)', textDecoration: 'none' }}>
              Return to Login Portal
            </a>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>
                  {isSignUp ? 'Already registered?' : 'New candidate?'}
                </span>{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); setIsSignUp(!isSignUp); setError(''); }} style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 600 }}>
                  {isSignUp ? 'Login to system' : 'Deploy Digital Twin'}
                </a>
              </div>
              {!isSignUp && (
                <a href="#" onClick={(e) => { e.preventDefault(); setIsForgotPassword(true); setError(''); }} style={{ color: 'var(--text-sub)', textDecoration: 'none' }}>
                  Forgot parameters key?
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Google Chooser Modal Overlay */}
      {showGoogleChooser && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(10,11,16,0.92)',
          backdropFilter: 'blur(8px)',
          zIndex: 10000,
          display: 'flex', justifyContent: 'center', alignItems: 'center',
          padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '420px', padding: '32px', border: '1px solid var(--border-color-hover)' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '8px' }}>Google Account Sandbox</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Select a simulated Google Account to authenticate. Each account creates and logs into its own isolated profile database.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {[
                { name: 'Kanimozhi', email: 'kanimozhi.twin@gmail.com' },
                { name: 'Sophia Patel', email: 'sophia.twin@gmail.com' },
                { name: 'Alex Mercer', email: 'alex.twin@gmail.com' },
                { name: 'Guest Polymath', email: 'guest.twin@gmail.com' }
              ].map((account, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    handleGoogleLogin(account.email, account.name);
                    setShowGoogleChooser(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '10px',
                    color: '#fff',
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'var(--transition)'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--secondary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  <div>
                    <strong style={{ fontSize: '0.875rem', display: 'block' }}>{account.name}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)' }}>{account.email}</span>
                  </div>
                  <ArrowRight size={16} color="var(--text-sub)" />
                </button>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>Or log into a custom sandbox Google profile:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                <input
                  type="text"
                  placeholder="Profile Name (e.g. John Doe)"
                  value={customGoogleName}
                  onChange={e => setCustomGoogleName(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem' }}
                />
                <input
                  type="email"
                  placeholder="Google Email (e.g. john@gmail.com)"
                  value={customGoogleEmail}
                  onChange={e => setCustomGoogleEmail(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff', fontSize: '0.85rem' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => {
                    if (customGoogleEmail.trim() && customGoogleName.trim()) {
                      handleGoogleLogin(customGoogleEmail, customGoogleName);
                      setShowGoogleChooser(false);
                    }
                  }}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
                >
                  Authenticate Sandbox
                </button>
                <button
                  onClick={() => setShowGoogleChooser(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Auth;
