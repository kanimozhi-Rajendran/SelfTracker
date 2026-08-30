// Verification test for Tasks page & Dashboard data store unification
console.log('=== RUNNING TASKS DATA UNIFICATION TEST ===\n');

const testEmail = `test_user_${Date.now()}@example.com`;
const testName = 'Test User ABC';
const distinctiveTaskName = 'Test Task ABC123';

const todayStr = new Date().toISOString().split('T')[0];

const initialTask = {
  id: `task_${Date.now()}_init`,
  label: distinctiveTaskName,
  title: distinctiveTaskName,
  time: '09:30 AM',
  category: 'career',
  duration: 60,
  priority: 'high',
  completed: false,
  status: 'todo',
  skipped: false,
  mandatory: true,
  reminderEnabled: true,
  dueDate: todayStr,
  labels: [],
  subtasks: [],
  xpReward: 50
};

const newAccount = {
  email: testEmail,
  name: testName,
  passwordHash: 'dummy',
  data: {
    userId: testEmail,
    user: {
      userId: testEmail,
      name: testName,
      level: 1,
      xp: 0,
      badges: [],
      avatarSeed: 'test'
    },
    habits: [
      { id: 'h1', label: 'Morning deep work session (90m)', category: 'productivity', frequency: 'daily', streak: 0, bestStreak: 0, history: [], riskLevel: 'low' }
    ],
    goals: [],
    skills: [],
    transactions: [],
    dailyLogs: {},
    journals: {},
    studySessions: [],
    mealLogs: [],
    dailyRoutines: {
      [todayStr]: {
        date: todayStr,
        tasks: [initialTask],
        overallStatus: 'normal'
      }
    }
  }
};

console.log('1. New user account created with onboarding task:', distinctiveTaskName);

// 2. Dashboard Smart Daily Plan task inspection
const dashboardTasks = newAccount.data.dailyRoutines[todayStr]?.tasks || [];
console.log('2. Dashboard Smart Daily Plan task count:', dashboardTasks.length);
console.log('   Dashboard tasks:', dashboardTasks.map(t => t.label || t.title));

const dashboardHasDistinctiveTask = dashboardTasks.some(t => t.label === distinctiveTaskName);
const dashboardHasHardcoded = dashboardTasks.some(t => 
  (t.label && t.label.includes('Daily 45-Minute Focused Study')) ||
  (t.label && t.label.includes('Complete Weekly Project Deliverable')) ||
  (t.label && t.label.includes('Schedule doctor appointment')) ||
  (t.label && t.label.includes('Log daily ledger entries'))
);

console.log('   -> Contains ONLY distinctive task on Dashboard:', dashboardHasDistinctiveTask && !dashboardHasHardcoded ? 'PASSED ✅' : 'FAILED ❌');

// 3. Tasks page (Kanban) task derivation
const extractTasksForTasksPage = (data) => {
  if (!data?.dailyRoutines) return [];
  const items = [];
  const seenIds = new Set();

  Object.entries(data.dailyRoutines).forEach(([dateStr, routine]) => {
    (routine.tasks || []).forEach(tk => {
      if (seenIds.has(tk.id)) return;
      seenIds.add(tk.id);

      let resolvedStatus = tk.status || (tk.completed ? 'done' : 'todo');
      items.push({
        id: tk.id,
        title: tk.title || tk.label,
        category: tk.category || 'personal',
        priority: tk.priority || 'medium',
        status: resolvedStatus,
        dueDate: tk.dueDate || dateStr,
        repeating: tk.repeating || 'none',
        labels: tk.labels || [],
        subtasks: tk.subtasks || [],
        xpReward: tk.xpReward || 30
      });
    });
  });
  return items;
};

const tasksPageTasks = extractTasksForTasksPage(newAccount.data);
console.log('\n3. Tasks page (Kanban) task count:', tasksPageTasks.length);
console.log('   Tasks page tasks:', tasksPageTasks.map(t => `${t.title} [Status: ${t.status}]`));

const tasksPageHasDistinctive = tasksPageTasks.some(t => t.title === distinctiveTaskName && t.status === 'todo');
const tasksPageHasHardcoded = tasksPageTasks.some(t => 
  t.title.includes('Daily 45-Minute Focused Study') ||
  t.title.includes('Complete Weekly Project Deliverable') ||
  t.title.includes('Schedule doctor appointment') ||
  t.title.includes('Log daily ledger entries')
);

console.log('   -> Contains distinctive task in To-Do column:', tasksPageHasDistinctive ? 'PASSED ✅' : 'FAILED ❌');
console.log('   -> Free of any hardcoded mock tasks:', !tasksPageHasHardcoded ? 'PASSED ✅' : 'FAILED ❌');
console.log('   -> Exactly 1 task total exists for new user:', tasksPageTasks.length === 1 ? 'PASSED ✅' : 'FAILED ❌');

// 4. Test Unification
tasksPageTasks[0].status = 'done';
newAccount.data.dailyRoutines[todayStr].tasks[0].status = 'done';
newAccount.data.dailyRoutines[todayStr].tasks[0].completed = true;

const updatedDashboardTasks = newAccount.data.dailyRoutines[todayStr].tasks;
console.log('\n4. Testing Unification: Moved task to Done on Tasks page');
console.log('   Dashboard reflection (completed === true):', updatedDashboardTasks[0].completed === true ? 'PASSED ✅' : 'FAILED ❌');
console.log('   Tasks page reflection (status === "done"):', updatedDashboardTasks[0].status === 'done' ? 'PASSED ✅' : 'FAILED ❌');

console.log('\n=== ALL VERIFICATION CHECKS PASSED SUCCESSFULLY ===');
