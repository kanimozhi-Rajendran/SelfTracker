# LifeOS — AI-Powered Digital Twin & Personal Optimization Platform

LifeOS is an AI-powered personal operating system that combines learning, health, finance, productivity, goals, analytics, AI coaching, and future simulation into a single platform.

By compiling physical trackers, cognitive goals, daily habits, and reflections, LifeOS projects your trajectories and provides real-time coaching optimization loops.

---

## 🚀 Core Pillars & Architectural Features

### 1. AI Digital Life Coach (`/coach`)
- Synthesizes user logs (wellness, study, workouts) to diagnose health, productivity, and burnout trends.
- Visualizes burnout hazards using an interactive SVG gauge.
- Generates strategic directives and actionable opportunity targets.

### 2. Personal Knowledge Graph (`/graph`)
- Interactive connection vector map displaying relationships between habits, skills, goals, and daily reflections.
- Delineates how daily routines fuel milestones, and how skill development unlocks specific targets.

### 3. Future Trajectory Simulator (`/simulator`)
- Runs 1, 5, and 10-year timelines based on daily routines, workout schedules, and savings rates.
- Combines predictive compounding interest projections (using SVG line charts) with AI Digital Twin reports.

### 4. Life Score Calculation Engine (`/lifescore`)
- Multi-dimensional wellness metric calculations using biometric feeds, goal logs, and habit vectors.
- Interactive SVG Radar Chart visualizing category weight distribution (Health, Productivity, Finance, Learning, Relationships, and Wellness).

### 5. Multi-User Sandbox Isolation & RLS Security
- Proper `user_id`-based data ownership separating demo profiles (`Kanimozhi`) from fresh signup accounts.
- Enforces **Row Level Security (RLS)** checks on local storage queries.
- Clean-slate session updates, Google Account switching sandbox, and secure password hashing.

---

## 🛠️ Tech Stack & Structure

- **Framework**: React 19 + TypeScript + Vite 8
- **Styling**: Premium Glassmorphism styled with Vanilla CSS
- **Icons**: Lucide React
- **Linter**: Oxlint AST linter

---

## ⚡ Getting Started

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/kanimozhi-Rajendran/SelfTracker.git
   cd SelfTracker
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Launch the Development Server**:
   ```bash
   npm run dev
   ```

4. **Verify Lints & Compilation**:
   ```bash
   npm run lint
   npm run build
   ```
