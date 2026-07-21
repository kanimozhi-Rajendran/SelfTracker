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
  Zap
} from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  // Onboarding data state initializations
  const [formData, setFormData] = useState<OnboardingData>({
    personal: {
      age: 23,
      gender: 'Female',
      country: 'India',
      language: 'Tamil & English',
      occupation: 'Software Engineer Intern',
      education: 'Master of Computer Applications'
    },
    goals: {
      career: 'Secure full-time FAANG Software Engineer (SDE-1) position',
      learning: 'Master machine learning and advanced system design principles',
      health: 'Improve cardiovascular endurance and run 10k sub-50',
      financial: 'Build an emergency capital vault of ₹100,000 and invest in index assets',
      personal: 'Develop consistent daily mindfulness and log reflections regularly'
    },
    health: {
      height: 165,
      weight: 60,
      activityLevel: 'moderate',
      sleepSchedule: '11:00 PM - 6:30 AM',
      foodPreference: 'High Protein Vegetarian',
      allergies: 'None'
    },
    finance: {
      monthlyIncome: 35000,
      monthlyExpenses: 12000,
      savingsTarget: 15000,
      investmentExperience: 'beginner'
    },
    learning: {
      interests: ['Computer Science', 'System Design', 'AI & Machine Learning'],
      skills: ['React.js', 'Data Structures', 'JavaScript'],
      currentTopics: ['Leetcode Recursion', 'TypeScript Generics'],
      targetSkills: ['System Design', 'ML modeling', 'Python Advanced'],
      learningStyle: 'visual'
    }
  });

  // Handle text field changes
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

  // Add tag items (comma separated parsing)
  const handleTagChange = (field: 'interests' | 'skills' | 'currentTopics' | 'targetSkills', input: string) => {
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
      <div className="glass-card" style={{
        width: '100%',
        maxWidth: '680px',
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
              {step === 1 && 'Personal Information'}
              {step === 2 && 'Life Core Goals'}
              {step === 3 && 'Biometric Health Matrix'}
              {step === 4 && 'Financial Strategy Parameters'}
              {step === 5 && 'Cognitive Learning Profile'}
            </h2>
          </div>
          <div style={{ display: 'flex', gap: '4px' }}>
            {Array.from({ length: totalSteps }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: '32px',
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
        <div style={{ minHeight: '320px', marginBottom: '32px' }}>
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
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Gender</label>
                  <select
                    value={formData.personal.gender}
                    onChange={e => handlePersonalChange('gender', e.target.value)}
                    className="input-field"
                    style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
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
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Language Preference</label>
                  <input
                    type="text"
                    value={formData.personal.language}
                    onChange={e => handlePersonalChange('language', e.target.value)}
                    className="input-field"
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
              </div>

              <div>
                <label className="label-text">Occupation / Role</label>
                <input
                  type="text"
                  value={formData.personal.occupation}
                  onChange={e => handlePersonalChange('occupation', e.target.value)}
                  className="input-field"
                  style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                />
              </div>

              <div>
                <label className="label-text">Education Level</label>
                <input
                  type="text"
                  value={formData.personal.education}
                  onChange={e => handlePersonalChange('education', e.target.value)}
                  className="input-field"
                  style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label className="label-text">Career Focus Goal</label>
                <textarea
                  value={formData.goals.career}
                  onChange={e => handleGoalChange('career', e.target.value)}
                  style={{ width: '100%', height: '56px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none' }}
                />
              </div>
              <div>
                <label className="label-text">Study & Learning Goal</label>
                <textarea
                  value={formData.goals.learning}
                  onChange={e => handleGoalChange('learning', e.target.value)}
                  style={{ width: '100%', height: '56px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none' }}
                />
              </div>
              <div>
                <label className="label-text">Health & Fitness Goal</label>
                <textarea
                  value={formData.goals.health}
                  onChange={e => handleGoalChange('health', e.target.value)}
                  style={{ width: '100%', height: '56px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Financial Target Goal</label>
                  <input
                    type="text"
                    value={formData.goals.financial}
                    onChange={e => handleGoalChange('financial', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Personal / Wellness Goal</label>
                  <input
                    type="text"
                    value={formData.goals.personal}
                    onChange={e => handleGoalChange('personal', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Height (cm)</label>
                  <input
                    type="number"
                    value={formData.health.height}
                    onChange={e => handleHealthChange('height', parseInt(e.target.value) || 0)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Weight (kg)</label>
                  <input
                    type="number"
                    value={formData.health.weight}
                    onChange={e => handleHealthChange('weight', parseInt(e.target.value) || 0)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Weekly Activity Level</label>
                  <select
                    value={formData.health.activityLevel}
                    onChange={e => handleHealthChange('activityLevel', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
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
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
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
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Allergies / Restrictions</label>
                  <input
                    type="text"
                    value={formData.health.allergies}
                    onChange={e => handleHealthChange('allergies', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={formData.finance.monthlyIncome}
                    onChange={e => handleFinanceChange('monthlyIncome', parseInt(e.target.value) || 0)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Monthly Expenses (₹)</label>
                  <input
                    type="number"
                    value={formData.finance.monthlyExpenses}
                    onChange={e => handleFinanceChange('monthlyExpenses', parseInt(e.target.value) || 0)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Target Monthly Savings (₹)</label>
                  <input
                    type="number"
                    value={formData.finance.savingsTarget}
                    onChange={e => handleFinanceChange('savingsTarget', parseInt(e.target.value) || 0)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Investment Experience</label>
                  <select
                    value={formData.finance.investmentExperience}
                    onChange={e => handleFinanceChange('investmentExperience', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  >
                    <option value="none">No experience (Saving cash)</option>
                    <option value="beginner">Beginner (Fixed deposits/mutual funds)</option>
                    <option value="intermediate">Intermediate (Equity/indices/cryptocurrency)</option>
                    <option value="expert">Expert (Active options/portfolio strategy)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label className="label-text">Learning Interests (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science, AI, Design, Finance"
                  value={formData.learning.interests.join(', ')}
                  onChange={e => handleTagChange('interests', e.target.value)}
                  style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Acquired Skills (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. React, Python, Cooking"
                    value={formData.learning.skills.join(', ')}
                    onChange={e => handleTagChange('skills', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Topics Studying Now (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. LeetCode recursion, MVC patterns"
                    value={formData.learning.currentTopics.join(', ')}
                    onChange={e => handleTagChange('currentTopics', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="label-text">Target Skills to Master (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. System Design, Neural Networks"
                    value={formData.learning.targetSkills.join(', ')}
                    onChange={e => handleTagChange('targetSkills', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  />
                </div>
                <div>
                  <label className="label-text">Preferred Learning Style</label>
                  <select
                    value={formData.learning.learningStyle}
                    onChange={e => handleLearningChange('learningStyle', e.target.value)}
                    style={{ width: '100%', padding: '12px', background: 'rgba(17,19,31,0.9)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff' }}
                  >
                    <option value="visual">Visual (Video roadmaps, graphs)</option>
                    <option value="auditory">Auditory (Lectures, discussions)</option>
                    <option value="kinesthetic">Kinesthetic (Writing sandbox code, quizzes)</option>
                    <option value="reading">Reading (Official documentations, manuals)</option>
                  </select>
                </div>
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
              Initialize LifeOS <Sparkles size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default Onboarding;
