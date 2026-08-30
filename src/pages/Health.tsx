import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Droplet, 
  Moon, 
  Activity, 
  Plus, 
  TrendingUp, 
  Sparkles,
  Camera,
  Utensils,
  Dumbbell,
  Scale
} from 'lucide-react';
import type { LifeOSData, DailyLog } from '../db/db';
import { dbService } from '../db/dbService';
import { aiService } from '../services/aiService';
import type { NutritionResult } from '../services/aiService';

interface HealthProps {
  data: LifeOSData;
  setData: (data: LifeOSData) => void;
  awardXp: (xp: number, message: string) => void;
}

interface MealLog {
  id: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  sugar: number;
  date: string;
}

export const Health: React.FC<HealthProps> = ({ data, setData, awardXp }) => {
  const today = new Date().toISOString().split('T')[0];
  const [activeSubTab, setActiveSubTab] = useState<'trackers' | 'diet' | 'fitness'>('trackers');

  // Set default fallback values
  const todayLog = data.dailyLogs[today] || {
    date: today,
    waterIntake: 0,
    sleepHours: 7.5,
    workoutMinutes: 0,
    mood: 'Neutral',
    energy: 6,
    habitsCompleted: []
  };

  const [waterAmount, setWaterAmount] = useState(250);
  const [sleepInput, setSleepInput] = useState(todayLog.sleepHours);
  const [workoutMins, setWorkoutMins] = useState(30);

  // Sub-tab 2: Diet states
  const [mealDescription, setMealDescription] = useState('');
  const [analyzingDiet, setAnalyzingDiet] = useState(false);
  const [nutritionReport, setNutritionReport] = useState<NutritionResult | null>(null);
  const mealLogs = data.mealLogs && data.mealLogs.length > 0 ? data.mealLogs : [
    { id: '1', description: 'Oatmeal with berries and chia seeds', calories: 350, protein: 12, carbs: 58, fat: 6, sugar: 12, date: today },
    { id: '2', description: 'Grilled chicken breast with brown rice and broccoli', calories: 550, protein: 42, carbs: 62, fat: 10, sugar: 2, date: today }
  ];
  const [selectedMockPhoto, setSelectedMockPhoto] = useState<string | null>(null);

  // Sub-tab 3: Fitness states
  const [weightLogs, setWeightLogs] = useState<{ date: string; weight: number }[]>([
    { date: '2026-07-01', weight: 62.5 },
    { date: '2026-07-10', weight: 61.2 },
    { date: '2026-07-20', weight: 60.0 }
  ]);
  const [stepsLog, setStepsLog] = useState<number>(8500);

  // Sync sleep input with state
  useEffect(() => {
    if (data.dailyLogs[today]) {
      setSleepInput(data.dailyLogs[today].sleepHours);
    }
  }, [data, today]);

  const updateLog = (key: keyof DailyLog, value: any) => {
    const updated = { ...data };
    if (!updated.dailyLogs[today]) {
      updated.dailyLogs[today] = { ...todayLog, [key]: value };
    } else {
      updated.dailyLogs[today] = {
        ...updated.dailyLogs[today],
        [key]: value
      };
    }
    setData(updated);
  };

  // Add water log
  const handleAddWater = (amt: number) => {
    const newIntake = todayLog.waterIntake + amt;
    updateLog('waterIntake', newIntake);
    awardXp(15, `Hydrated: +${amt}ml water`);
  };

  // Log Workout
  const handleLogWorkout = () => {
    if (workoutMins <= 0) return;
    const newWorkoutMinutes = todayLog.workoutMinutes + workoutMins;
    updateLog('workoutMinutes', newWorkoutMinutes);
    
    const updated = { ...data };
    if (updated.dailyLogs[today] && !updated.dailyLogs[today].habitsCompleted.includes('h_gym')) {
      updated.dailyLogs[today].habitsCompleted.push('h_gym');
      const gymHabit = updated.habits.find(h => h.id === 'h_gym');
      if (gymHabit) {
        gymHabit.streak += 1;
        if (gymHabit.streak > gymHabit.bestStreak) gymHabit.bestStreak = gymHabit.streak;
        if (!gymHabit.history.includes(today)) gymHabit.history.push(today);
      }
    }
    setData(updated);

    awardXp(60, `Logged workout: ${workoutMins} minutes active strength session`);
  };

  // Nutrition Analysis
  const handleAnalyzeNutrition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealDescription.trim() && !selectedMockPhoto) return;

    setAnalyzingDiet(true);
    try {
      const apiKey = dbService.getActiveAiConfig().key;
      const desc = mealDescription || (selectedMockPhoto ? `Scanned food item: ${selectedMockPhoto}` : '');
      const report = await aiService.getNutrition(desc, !!selectedMockPhoto, apiKey);
      setNutritionReport(report);

      // Add to meal logs
      const newMeal: MealLog = {
        id: `ml_${Date.now()}`,
        description: desc,
        calories: report.calories,
        protein: report.protein,
        carbs: report.carbs,
        fat: report.fat,
        sugar: report.sugar,
        date: today
      };
      const updated = { ...data };
      if (!updated.mealLogs) {
        updated.mealLogs = [];
      }
      updated.mealLogs = [newMeal, ...updated.mealLogs];
      setData(updated);
      awardXp(40, `AI nutrition analysis completed: ${report.calories} kcal estimated`);
      setMealDescription('');
      setSelectedMockPhoto(null);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingDiet(false);
    }
  };

  // Onboarding parameters checks
  const account = dbService.getCurrentUserAccount();
  const onboarding = account?.onboarding;

  // Calculate BMI and Daily Calorie Target
  const height = onboarding?.health.height || 165;
  const weight = onboarding?.health.weight || 60;
  const bmi = parseFloat((weight / ((height / 100) ** 2)).toFixed(1));

  const getBmiCategory = (bmiVal: number) => {
    if (bmiVal < 18.5) return { text: 'Underweight', color: 'var(--warning)' };
    if (bmiVal < 25) return { text: 'Optimal BMI', color: 'var(--success)' };
    if (bmiVal < 30) return { text: 'Overweight', color: 'var(--warning)' };
    return { text: 'Obese', color: 'var(--danger)' };
  };

  const bmiCat = getBmiCategory(bmi);

  // Calorie target calculations: BMR estimation
  const calTarget = onboarding?.health.activityLevel === 'sedentary' ? 1800 
    : onboarding?.health.activityLevel === 'moderate' ? 2200 
    : 2600;

  const totalCaloriesToday = mealLogs
    .filter(m => m.date === today)
    .reduce((acc, m) => acc + m.calories, 0);

  const calPercent = Math.min(100, Math.round((totalCaloriesToday / calTarget) * 100));
  const waterGoal = 3000;
  const waterPercent = Math.min(100, Math.round((todayLog.waterIntake / waterGoal) * 100));

  // AI workout planners based on onboarding target goals
  const getWorkoutPlan = () => {
    const activity = onboarding?.health.activityLevel || 'moderate';
    const isWeightLoss = (onboarding?.goals.health.toLowerCase().includes('loss') || onboarding?.goals.health.toLowerCase().includes('lose') || bmi > 25);
    
    if (isWeightLoss) {
      return {
        title: "Fat Oxidation & Endurance Plan",
        exercises: [
          "30m Cardiovascular Interval (HIIT) - target 140+ HR",
          "Goblet Squats - 3 sets x 15 reps",
          "Kettlebell Swings - 4 sets x 20 reps",
          "Plank Holds - 3 sets x 60 seconds"
        ],
        tip: "Maintain calorie deficit parameters. Boost steps targets to 10,000+ daily logs."
      };
    } else {
      return {
        title: "Hypertrophy & Strength Index Plan",
        exercises: [
          "Barbell Bench Press - 4 sets x 8 reps",
          "Romanian Deadlifts - 3 sets x 10 reps",
          "Overhead Press - 4 sets x 8 reps",
          "Pull-ups / Lat Pulldowns - 3 sets x max reps"
        ],
        tip: "Ensure lean protein targets exceed 2.0g per kg of weight to fuel muscle building."
      };
    }
  };

  const workoutPlan = getWorkoutPlan();

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '4px' }}>Biometric Health & Diet Node</h1>
        <p style={{ color: 'var(--text-muted)' }}>AI nutrition analysis, calorie tracking, gym loggers, and personalized fitness strategy planners.</p>
      </div>

      {/* Sub tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '28px' }}>
        {[
          { id: 'trackers', label: 'Bio-Loggers', icon: Heart },
          { id: 'diet', label: 'AI Nutrition Hub', icon: Utensils },
          { id: 'fitness', label: 'Fitness & Workout Plan', icon: Dumbbell }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className="glass-card"
              style={{
                padding: '10px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: isSelected ? '#fff' : 'var(--text-muted)',
                borderColor: isSelected ? 'var(--secondary)' : 'var(--border-color)',
                background: isSelected ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.01)',
                cursor: 'pointer',
                transition: 'var(--transition)'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Sub-tab 1: Bio Loggers */}
      {activeSubTab === 'trackers' && (
        <div>
          <div className="grid-3" style={{ marginBottom: '32px' }}>
            {/* Hydration Tracker */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>Hydration Matrix</h3>
                  <Droplet color="var(--primary)" size={20} />
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0' }}>
                  <div style={{ 
                    width: '120px', 
                    height: '140px', 
                    border: '3px solid rgba(255,255,255,0.15)', 
                    borderTop: 'none',
                    borderRadius: '0 0 16px 16px',
                    position: 'relative',
                    overflow: 'hidden',
                    background: 'rgba(10,11,16,0.3)'
                  }}>
                    <div style={{ 
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      width: '100%',
                      height: `${waterPercent}%`,
                      background: 'linear-gradient(0deg, #1e3a8a 0%, #3b82f6 100%)',
                      transition: 'height 0.5s ease-in-out',
                      opacity: 0.8
                    }}>
                      <div style={{
                        position: 'absolute',
                        top: '-6px',
                        left: 0,
                        width: '200%',
                        height: '12px',
                        background: 'rgba(59,130,246,0.4)',
                        borderRadius: '40%',
                        animation: 'wave 4s infinite linear'
                      }} />
                    </div>
                    <div style={{ 
                      position: 'absolute', 
                      top: '50%', 
                      left: '50%', 
                      transform: 'translate(-50%, -50%)',
                      fontWeight: 'bold',
                      fontSize: '1.25rem',
                      textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                      zIndex: 20
                    }}>
                      {waterPercent}%
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: '800' }}>{todayLog.waterIntake}</span>
                  <span style={{ color: 'var(--text-muted)' }}> / {waterGoal} ml</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn btn-secondary" style={{ flex: 1, padding: '8px' }} onClick={() => handleAddWater(250)}>+250ml</button>
                <button className="btn btn-secondary" style={{ flex: 1, padding: '8px' }} onClick={() => handleAddWater(500)}>+500ml</button>
                <button className="btn btn-primary" style={{ flex: 1, padding: '8px' }} onClick={() => handleAddWater(1000)}>+1L</button>
              </div>
            </div>

            {/* Sleep Tracker */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>Sleep Architecture</h3>
                  <Moon color="var(--secondary)" size={20} />
                </div>

                <div style={{ textAlign: 'center', margin: '30px 0' }}>
                  <span style={{ fontSize: '4.5rem', fontWeight: 800, lineHeight: 1 }}>{sleepInput}</span>
                  <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}> hrs</span>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                    Onboarding target rest: {onboarding?.health.sleepSchedule.split(' - ')[0] || '11:00 PM'}
                  </p>
                </div>
              </div>

              <div>
                <input 
                  type="range" 
                  min="4" 
                  max="12" 
                  step="0.5"
                  value={sleepInput}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setSleepInput(val);
                    updateLog('sleepHours', val);
                  }}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.1)',
                    height: '6px',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    accentColor: 'var(--secondary)',
                    marginBottom: '16px'
                  }}
                />
                <button 
                  className="btn btn-secondary" 
                  style={{ width: '100%' }}
                  onClick={() => awardXp(20, `Sleep log saved: ${sleepInput} hours`)}
                >
                  Confirm Logs
                </button>
              </div>
            </div>

            {/* Workout Logger */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--text-muted)' }}>Workout Logger</h3>
                  <Activity color="var(--accent)" size={20} />
                </div>

                <div style={{ margin: '20px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    <span>Session Duration</span>
                    <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{workoutMins} mins</span>
                  </div>
                  <input 
                    type="range" 
                    min="10" 
                    max="120" 
                    step="5"
                    value={workoutMins}
                    onChange={(e) => setWorkoutMins(parseInt(e.target.value))}
                    style={{
                      width: '100%',
                      background: 'rgba(255,255,255,0.1)',
                      height: '6px',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      accentColor: 'var(--accent)',
                      marginBottom: '20px'
                    }}
                  />

                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span>Logged Today:</span>
                      <span style={{ fontWeight: 'bold' }}>{todayLog.workoutMinutes} mins</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Estimated Calorie Burn:</span>
                      <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>{todayLog.workoutMinutes * 8} kcal</span>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                className="btn btn-primary" 
                style={{ width: '100%' }}
                onClick={handleLogWorkout}
              >
                Trigger Workout Session
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 2: Diet Hub */}
      {activeSubTab === 'diet' && (
        <div className="grid-2">
          {/* Calorie input form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Utensils size={20} color="var(--accent)" /> AI Diet Analyzer
              </h3>
              
              <form onSubmit={handleAnalyzeNutrition} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="label-text">Describe your meal</label>
                  <textarea
                    placeholder="e.g. Scrambled eggs with toast, banana, and protein whey shake"
                    value={mealDescription}
                    onChange={e => setMealDescription(e.target.value)}
                    style={{ width: '100%', height: '80px', padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '10px', color: '#fff', resize: 'none', outline: 'none' }}
                  />
                </div>

                {/* Simulated Image Scan Selection */}
                <div>
                  <label className="label-text">Or select food photo scan simulation</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {[
                      { label: 'Green Salad', key: 'Garden Salad Bowl' },
                      { label: 'Chicken Rice', key: 'Grilled chicken breast with brown rice' },
                      { label: 'Beef Burger', key: 'Premium double beef burger with cheese' }
                    ].map(p => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setSelectedMockPhoto(p.key)}
                        className="glass-card"
                        style={{
                          flex: 1,
                          padding: '10px',
                          fontSize: '0.8rem',
                          color: selectedMockPhoto === p.key ? '#fff' : 'var(--text-muted)',
                          borderColor: selectedMockPhoto === p.key ? 'var(--accent)' : 'var(--border-color)',
                          background: selectedMockPhoto === p.key ? 'rgba(20,184,166,0.15)' : 'rgba(255,255,255,0.01)',
                          cursor: 'pointer'
                        }}
                      >
                        <Camera size={14} style={{ display: 'block', margin: '0 auto 4px' }} />
                        {p.label}
                      </button>
                    ))}
                  </div>
                  {selectedMockPhoto && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent)', display: 'block', marginTop: '6px' }}>
                      📸 Scan targets selected: {selectedMockPhoto}
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!mealDescription.trim() && !selectedMockPhoto}
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '8px', opacity: (mealDescription.trim() || selectedMockPhoto) ? 1 : 0.5 }}
                >
                  {analyzingDiet ? 'Evaluating macro ratios...' : 'Deploy AI Macro Scan'}
                </button>
              </form>
            </div>

            {/* Nutrition Report Display */}
            {nutritionReport && (
              <div className="glass-card pulse-glow-purple" style={{ border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139, 92, 246, 0.03)' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="var(--secondary)" /> AI Nutrition Breakdown
                </h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', marginBottom: '20px' }}>
                  <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PROTEIN</span>
                    <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--accent)' }}>{nutritionReport.protein}g</span>
                  </div>
                  <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CARBS</span>
                    <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 'bold' }}>{nutritionReport.carbs}g</span>
                  </div>
                  <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>FAT</span>
                    <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 'bold' }}>{nutritionReport.fat}g</span>
                  </div>
                  <div style={{ padding: '10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SUGAR</span>
                    <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--danger)' }}>{nutritionReport.sugar}g</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                  <div>
                    <strong style={{ color: 'var(--success)' }}>Healthier Alternatives:</strong>
                    <ul style={{ paddingLeft: '20px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {nutritionReport.alternatives.map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                  </div>
                  <div style={{ marginTop: '4px' }}>
                    <strong style={{ color: 'var(--warning)' }}>Missing Micronutrients:</strong>
                    <span style={{ display: 'block', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {nutritionReport.missingNutrients.join(', ')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Daily calorie ring & meal logs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Calorie Index Pool</h3>
              
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <span>Daily Intake Target</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{totalCaloriesToday} / {calTarget} kcal</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${calPercent}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '4px' }}></div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ height: 'fit-content' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Daily Food Registry</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                {mealLogs.filter(m => m.date === today).map(m => (
                  <div 
                    key={m.id}
                    style={{
                      padding: '12px 16px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#fff' }}>{m.description}</span>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        P: {m.protein}g | C: {m.carbs}g | F: {m.fat}g
                      </span>
                    </div>
                    <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--secondary)' }}>
                      {m.calories} kcal
                    </span>
                  </div>
                ))}
                {!mealLogs.filter(m => m.date === today).length && (
                  <span style={{ color: 'var(--text-sub)', fontSize: '0.85rem', textAlign: 'center', display: 'block', padding: '20px' }}>
                    No meals logged today.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tab 3: Fitness & workout plan */}
      {activeSubTab === 'fitness' && (
        <div className="grid-2">
          {/* Dynamic BMI & targets */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Scale size={20} color="var(--primary)" /> Biometric Indices
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.80rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>CALCULATED BMI</span>
                  <span style={{ fontSize: '2rem', fontWeight: 'bold', color: bmiCat.color }}>{bmi}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: bmiCat.color, fontWeight: 600, marginTop: '2px' }}>{bmiCat.text}</span>
                </div>
                <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.80rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>DAILY STEPS TARGET</span>
                  <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent)' }}>{stepsLog.toLocaleString()}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Target: 10,000 steps</span>
                </div>
              </div>

              <div>
                <label className="label-text">Log Steps Today</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input
                    type="number"
                    value={stepsLog}
                    onChange={e => setStepsLog(parseInt(e.target.value) || 0)}
                    style={{ flex: 1, padding: '10px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', color: '#fff' }}
                  />
                  <button 
                    onClick={() => awardXp(20, `Logged ${stepsLog} steps today`)}
                    className="btn btn-secondary"
                  >
                    Save Steps
                  </button>
                </div>
              </div>
            </div>

            {/* Weight logs chart mockup */}
            <div className="glass-card">
              <h3 style={{ fontSize: '1.25rem', marginBottom: '16px' }}>Weight Progress Projections</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {weightLogs.map((wl, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid var(--border-color)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{wl.date}</span>
                    <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{wl.weight} kg</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Recommended workout schedule */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Dumbbell size={20} color="var(--secondary)" /> AI Dynamic Exercise Planner
            </h3>
            <span className="pill" style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--secondary)', fontSize: '0.75rem', marginBottom: '12px', display: 'inline-block' }}>
              {workoutPlan.title}
            </span>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Optimized for activity type: <strong>{onboarding?.health.activityLevel || 'Moderate'}</strong>, target weight goal: <strong>{onboarding?.goals.health}</strong>.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {workoutPlan.exercises.map((ex, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                  <div style={{ marginTop: '2px', width: '6px', height: '6px', borderRadius: '50%', background: 'var(--secondary)' }}></div>
                  <span style={{ fontSize: '0.85rem', color: '#fff' }}>{ex}</span>
                </div>
              ))}
            </div>

            <div style={{ padding: '14px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: '10px', fontSize: '0.8rem', color: 'var(--warning)' }}>
              ⚠️ AI TWIN TIP: {workoutPlan.tip}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Health;
