import React, { useState } from 'react';
import { dbService } from '../db/dbService';
import type { OnboardingData } from '../db/dbService';
import { 
  User, 
  Target, 
  Heart, 
  Coins, 
  GraduationCap, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles,
  Zap,
  Sliders
} from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  // Expanded Onboarding data state initializations
  const [formData, setFormData] = useState<OnboardingData>({
    personal: {
      age: 25,
      gender: 'Female',
      country: 'United States',
      language: 'English',
      occupation: 'working_professional', // One of the 10 specific life stages!
      education: 'Bachelor of Science',
      availableTime: 'more_120',
      wakeUpTime: '07:00 AM',
      sleepTime: '11:00 PM'
    },
    goals: {
      career: 'Advance to Senior Engineer',
      learning: 'Learn System Design and Go',
      health: 'Improve core strength and workout 3 times/week',
      financial: 'Build investment fund of $30,000',
      personal: 'Read 2 books a month'
    },
    health: {
      height: 170,
      weight: 65,
      activityLevel: 'moderate',
      sleepSchedule: '11:00 PM - 7:00 AM',
      foodPreference: 'Vegetarian',
      allergies: 'None'
    },
    finance: {
      monthlyIncome: 100000,
      monthlyExpenses: 40000,
      savingsTarget: 30000,
      investmentExperience: 'beginner'
    },
    learning: {
      interests: ['System Design', 'Software Architecture', 'Cognitive Neuroscience'],
      skills: ['React', 'TypeScript', 'TailwindCSS'],
      currentTopics: ['Generics in Go', 'Distributed Systems'],
      targetSkills: ['Go REST API', 'Load Balancer optimization'],
      learningStyle: 'visual',
      weaknesses: ['Public Speaking', 'Task Delegation']
    },
    preferences: {
      theme: 'dark',
      notifications: 'essential'
    }
  });

  // Handle personal fields changes
  const handlePersonalChange = (field: keyof OnboardingData['personal'], value: any) => {
    setFormData(prev => ({
      ...prev,
      personal: { ...prev.personal, [field]: value }
    }));
  };

  const handleGoalChange = (field: keyof OnboardingData['goals'], value: string) => {
    setFormData(prev => ({
      ...prev,
      goals: { ...prev.goals, [field]: value }
    }));
  };

  const handleHealthChange = (field: keyof OnboardingData['health'], value: any) => {
    setFormData(prev => ({
      ...prev,
      health: { ...prev.health, [field]: value }
    }));
  };

  const handleFinanceChange = (field: keyof OnboardingData['finance'], value: any) => {
    setFormData(prev => ({
      ...prev,
      finance: { ...prev.finance, [field]: value }
    }));
  };

  const handleLearningChange = (field: keyof OnboardingData['learning'], value: any) => {
    setFormData(prev => ({
      ...prev,
      learning: { ...prev.learning, [field]: value }
    }));
  };

  const handlePreferenceChange = (field: 'theme' | 'notifications', value: any) => {
    setFormData(prev => ({
      ...prev,
      preferences: { ...prev.preferences!, [field]: value }
    }));
  };

  const handleTagChange = (field: 'interests' | 'skills' | 'currentTopics' | 'targetSkills' | 'weaknesses', input: string) => {
    const arr = input.split(',').map(s => s.trim()).filter(Boolean);
    setFormData(prev => ({
      ...prev,
      learning: { ...prev.learning, [field]: arr }
    }));
  };

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFinish = () => {
    // Update main user profile values to reflect selected life stage
    const activeAccount = dbService.getCurrentUserAccount();
    if (activeAccount) {
      const data = activeAccount.data;
      data.user.role = formData.personal.occupation as any;
      dbService.updateCurrentUserData(data);
    }
    
    dbService.saveOnboarding(formData);
    onComplete();
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative'
    }}>
      <div className="glass-card glow-violet" style={{
        width: '100%',
        maxWidth: '720px',
        padding: '40px',
        border: '1px solid var(--border-color-hover)',
        borderRadius: '24px',
        background: 'rgba(17, 19, 31, 0.85)'
      }}>
        {/* Top Progress bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              STEP {step} OF {totalSteps}
            </span>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '4px' }}>
              {step === 1 && 'Personal Profile Identity'}
              {step === 2 && 'Life Core Aspirations'}
              {step === 3 && 'Biometric Health Matrix'}
              {step === 4 && 'Financial Strategy Parameters'}
              {step === 5 && 'Cognitive Learning Profile'}
              {step === 6 && 'System Preferences'}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '4px' }}>
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: '24px',
                  height: '6px',
                  borderRadius: '3px',
                  background: idx + 1 <= step ? 'var(--grad-primary)' : 'rgba(255,255,255,0.05)',
                  transition: 'var(--transition)'
                }}
              />
            ))}
          </div>
        </div>

        {/* Step contents */}
        <div style={{ minHeight: '340px', marginBottom: '32px' }}>
          
          {/* STEP 1: IDENTITY */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Age</label>
                  <input
                    type="number"
                    value={formData.personal.age}
                    onChange={e => handlePersonalChange('age', parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Gender (Optional)</label>
                  <select
                    value={formData.personal.gender}
                    onChange={e => handlePersonalChange('gender', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say / Optional</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Country</label>
                  <input
                    type="text"
                    value={formData.personal.country}
                    onChange={e => handlePersonalChange('country', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Primary Language</label>
                  <input
                    type="text"
                    value={formData.personal.language}
                    onChange={e => handlePersonalChange('language', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Life Stage Role</label>
                  <select
                    value={formData.personal.occupation}
                    onChange={e => handlePersonalChange('occupation', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="school_student">School Student</option>
                    <option value="college_student">College Student</option>
                    <option value="university_student">University Student</option>
                    <option value="job_seeker">Job Seeker</option>
                    <option value="working_professional">Working Professional</option>
                    <option value="freelancer">Freelancer</option>
                    <option value="entrepreneur">Entrepreneur</option>
                    <option value="homemaker">Homemaker</option>
                    <option value="parent">Parent / Family Head</option>
                    <option value="senior_citizen">Senior Citizen</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Education Level</label>
                  <input
                    type="text"
                    value={formData.personal.education}
                    onChange={e => handlePersonalChange('education', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Focus Hours</label>
                  <select
                    value={formData.personal.availableTime || 'more_120'}
                    onChange={e => handlePersonalChange('availableTime', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="less_30">Less than 30 mins</option>
                    <option value="30_60">30 - 60 mins</option>
                    <option value="60_120">1 - 2 hours</option>
                    <option value="more_120">More than 2 hours</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Wake-Up Time</label>
                  <input
                    type="text"
                    value={formData.personal.wakeUpTime || '07:00 AM'}
                    onChange={e => handlePersonalChange('wakeUpTime', e.target.value)}
                    className="input-field"
                    placeholder="e.g. 07:00 AM"
                  />
                </div>
                <div>
                  <label className="label-text">Sleep Time</label>
                  <input
                    type="text"
                    value={formData.personal.sleepTime || '11:00 PM'}
                    onChange={e => handlePersonalChange('sleepTime', e.target.value)}
                    className="input-field"
                    placeholder="e.g. 11:00 PM"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ASPIRATIONS */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label className="label-text">Career / Vocation Goal</label>
                <textarea
                  value={formData.goals.career}
                  onChange={e => handleGoalChange('career', e.target.value)}
                  style={{ width: '100%', height: '52px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none', outline: 'none' }}
                />
              </div>
              <div>
                <label className="label-text">Study & Cognitive Goal</label>
                <textarea
                  value={formData.goals.learning}
                  onChange={e => handleGoalChange('learning', e.target.value)}
                  style={{ width: '100%', height: '52px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none', outline: 'none' }}
                />
              </div>
              <div>
                <label className="label-text">Health & Fitness Goal</label>
                <textarea
                  value={formData.goals.health}
                  onChange={e => handleGoalChange('health', e.target.value)}
                  style={{ width: '100%', height: '52px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none', outline: 'none' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Financial Target Goal</label>
                  <input
                    type="text"
                    value={formData.goals.financial}
                    onChange={e => handleGoalChange('financial', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Personal / Wellness Goal</label>
                  <input
                    type="text"
                    value={formData.goals.personal}
                    onChange={e => handleGoalChange('personal', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BIOMETRIC HEALTH */}
          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Height (cm)</label>
                  <input
                    type="number"
                    value={formData.health.height}
                    onChange={e => handleHealthChange('height', parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Weight (kg)</label>
                  <input
                    type="number"
                    value={formData.health.weight}
                    onChange={e => handleHealthChange('weight', parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Weekly Activity Level</label>
                  <select
                    value={formData.health.activityLevel}
                    onChange={e => handleHealthChange('activityLevel', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="sedentary">Sedentary (No workouts)</option>
                    <option value="light">Light (1-2 days/week)</option>
                    <option value="moderate">Moderate (3-4 days/week)</option>
                    <option value="active">Active (5-6 days/week)</option>
                    <option value="very_active">Athlete (Daily high-intensity)</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Target Sleep Windows</label>
                  <input
                    type="text"
                    value={formData.health.sleepSchedule}
                    onChange={e => handleHealthChange('sleepSchedule', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Diet / Food Preference</label>
                  <input
                    type="text"
                    value={formData.health.foodPreference}
                    onChange={e => handleHealthChange('foodPreference', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Allergies / Restrictions</label>
                  <input
                    type="text"
                    value={formData.health.allergies}
                    onChange={e => handleHealthChange('allergies', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: FINANCIAL */}
          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Monthly Income ($ / ₹)</label>
                  <input
                    type="number"
                    value={formData.finance.monthlyIncome}
                    onChange={e => handleFinanceChange('monthlyIncome', parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Monthly Expenses ($ / ₹)</label>
                  <input
                    type="number"
                    value={formData.finance.monthlyExpenses}
                    onChange={e => handleFinanceChange('monthlyExpenses', parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Target Monthly Savings ($ / ₹)</label>
                  <input
                    type="number"
                    value={formData.finance.savingsTarget}
                    onChange={e => handleFinanceChange('savingsTarget', parseInt(e.target.value) || 0)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Investment Experience</label>
                  <select
                    value={formData.finance.investmentExperience}
                    onChange={e => handleFinanceChange('investmentExperience', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="none">No experience (Saving cash)</option>
                    <option value="beginner">Beginner (Index/Mutual Funds)</option>
                    <option value="intermediate">Intermediate (Individual Equity/Cryptocurrency)</option>
                    <option value="expert">Expert (Active Portfolio allocation)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: COGNITIVE LEARNING */}
          {step === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label className="label-text">Learning Interests (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Design, Neural Networks, Stock Investing"
                  value={formData.learning.interests.join(', ')}
                  onChange={e => handleTagChange('interests', e.target.value)}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Acquired Skills (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Coding, Speaking, Analytics"
                    value={formData.learning.skills.join(', ')}
                    onChange={e => handleTagChange('skills', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Skills Studying Now (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. System Design roadmaps, Leetcode"
                    value={formData.learning.currentTopics.join(', ')}
                    onChange={e => handleTagChange('currentTopics', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Skill Weaknesses (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Public Speaking, Writing copy"
                    value={formData.learning.weaknesses?.join(', ') || ''}
                    onChange={e => handleTagChange('weaknesses', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Preferred Learning Style</label>
                  <select
                    value={formData.learning.learningStyle}
                    onChange={e => handleLearningChange('learningStyle', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="visual">Visual (Video roadmaps, graphs)</option>
                    <option value="auditory">Auditory (Lectures, audio coach)</option>
                    <option value="kinesthetic">Kinesthetic (Active coding, quizzes)</option>
                    <option value="reading">Reading (Manuals, documentation sheets)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: PREFERENCES & SYSTEM */}
          {step === 6 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Theme Preference</label>
                  <select
                    value={formData.preferences?.theme || 'dark'}
                    onChange={e => handlePreferenceChange('theme', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="dark">Premium Dark (Neon violet)</option>
                    <option value="light">Minimalist Light (Steel grey)</option>
                    <option value="amoled">Amoled Sovereign (Pure pitch black)</option>
                  </select>
                </div>
                <div>
                  <label className="label-text">Notification Mode</label>
                  <select
                    value={formData.preferences?.notifications || 'essential'}
                    onChange={e => handlePreferenceChange('notifications', e.target.value)}
                    className="input-field"
                    style={{ background: 'rgba(17,19,31,0.95)' }}
                  >
                    <option value="all">Active AI Notifications (Remind everything)</option>
                    <option value="essential">Essential Reminders (Medicines, Bills, Meetings)</option>
                    <option value="none">Sovereign Silence (No popups)</option>
                  </select>
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.03)', padding: '20px', borderRadius: '14px', textAlign: 'center' }}>
                <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '8px' }}>🤖</span>
                <strong style={{ fontSize: '0.95rem', display: 'block', marginBottom: '6px' }}>Onboarding Verification Ready</strong>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Clicking the button below compiles your digital twin core settings. Evolve your level and earn XP immediately.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Bottom controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {step > 1 ? (
            <button
              onClick={prevStep}
              className="btn btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <ChevronLeft size={16} /> Back
            </button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <button
              onClick={nextStep}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              Next Step <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="btn btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--grad-teal)', border: 'none' }}
            >
              Deploy Personal Twin <Sparkles size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
