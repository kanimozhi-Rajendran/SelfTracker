// Real Notification & Reminder Engine for LifeOS Self-Tracker
import type { LifeOSData, RoutineTask, Habit } from '../db/db';

const NOTIFIED_STORAGE_KEY = 'lifeos_notified_reminders_';

export interface ReminderItem {
  id: string;
  type: 'task' | 'habit';
  title: string;
  category: string;
  timeStr: string;
  triggerDate: Date;
  completed: boolean;
  skipped?: boolean;
  missed?: boolean;
  snoozedUntil?: string;
  linkedId?: string;
}

export const reminderService = {
  // Check if browser notifications are supported
  isSupported: (): boolean => {
    return typeof window !== 'undefined' && 'Notification' in window;
  },

  // Check current permission state
  getPermission: (): NotificationPermission => {
    if (!reminderService.isSupported()) return 'denied';
    return Notification.permission;
  },

  // Request browser permission with user interaction
  requestPermission: async (): Promise<NotificationPermission> => {
    if (!reminderService.isSupported()) return 'denied';
    try {
      const permission = await Notification.requestPermission();
      return permission;
    } catch {
      return 'denied';
    }
  },

  // Register or get active Service Worker
  getServiceWorkerRegistration: async (): Promise<ServiceWorkerRegistration | null> => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return null;
    }
    try {
      const registration = await navigator.serviceWorker.ready;
      return registration;
    } catch (e) {
      console.warn("Service worker not ready:", e);
      return null;
    }
  },

  // Parse time formats ("08:00 AM", "01:00 PM", "Morning", "14:30") into a concrete Date for today
  parseTimeToDate: (timeStr: string, baseDate = new Date()): Date => {
    const d = new Date(baseDate);
    const clean = (timeStr || '').trim().toUpperCase();

    // Word slots fallbacks
    if (clean === 'MORNING') {
      d.setHours(8, 0, 0, 0);
      return d;
    }
    if (clean === 'AFTERNOON') {
      d.setHours(13, 0, 0, 0);
      return d;
    }
    if (clean === 'EVENING') {
      d.setHours(18, 0, 0, 0);
      return d;
    }
    if (clean === 'NIGHT') {
      d.setHours(21, 0, 0, 0);
      return d;
    }

    // Match "HH:MM AM/PM" or "H:MM AM/PM"
    const match12 = clean.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
    if (match12) {
      let hours = parseInt(match12[1], 10);
      const minutes = parseInt(match12[2], 10);
      const period = match12[3];

      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      d.setHours(hours, minutes, 0, 0);
      return d;
    }

    // Match 24-hour "HH:MM"
    const match24 = clean.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      const hours = parseInt(match24[1], 10);
      const minutes = parseInt(match24[2], 10);
      d.setHours(hours, minutes, 0, 0);
      return d;
    }

    // Default to 8:00 AM
    d.setHours(8, 0, 0, 0);
    return d;
  },

  // Get list of reminders fired today from session/local storage
  getNotifiedIdsToday: (todayStr: string): Set<string> => {
    try {
      const stored = localStorage.getItem(`${NOTIFIED_STORAGE_KEY}${todayStr}`);
      if (!stored) return new Set<string>();
      return new Set<string>(JSON.parse(stored));
    } catch {
      return new Set<string>();
    }
  },

  // Record a fired reminder ID
  markAsNotifiedToday: (todayStr: string, reminderId: string) => {
    try {
      const set = reminderService.getNotifiedIdsToday(todayStr);
      set.add(reminderId);
      localStorage.setItem(`${NOTIFIED_STORAGE_KEY}${todayStr}`, JSON.stringify(Array.from(set)));
    } catch (e) {
      console.warn("Failed to persist notified ID:", e);
    }
  },

  // Clear notified IDs for testing / reset
  clearNotifiedIdsToday: (todayStr: string) => {
    try {
      localStorage.removeItem(`${NOTIFIED_STORAGE_KEY}${todayStr}`);
    } catch (e) {
      console.warn("Failed to clear notified IDs:", e);
    }
  },

  // Send immediate browser notification
  sendNotification: async (
    title: string,
    options: {
      body?: string;
      tag?: string;
      data?: any;
      icon?: string;
      badge?: string;
      actions?: Array<{ action: string; title: string }>;
    } = {}
  ): Promise<boolean> => {
    if (!reminderService.isSupported()) return false;
    if (Notification.permission !== 'granted') return false;

    const notifOptions = {
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      tag: options.tag || `lifeos-${Date.now()}`,
      renotify: true,
      body: options.body || 'Daily routine self-tracker reminder.',
      data: options.data || {},
      actions: options.actions || [
        { action: 'snooze', title: '💤 Snooze 10m' },
        { action: 'done', title: '✅ Mark Done' }
      ]
    };

    // Try service worker showNotification first (supports action buttons and background focus)
    const registration = await reminderService.getServiceWorkerRegistration();
    if (registration && 'showNotification' in registration) {
      try {
        await registration.showNotification(title, notifOptions);
        return true;
      } catch (e) {
        console.warn("ServiceWorker showNotification failed, falling back to Notification constructor:", e);
      }
    }

    // Fallback to standard Notification API
    try {
      const notif = new Notification(title, notifOptions);
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
      return true;
    } catch (e) {
      console.error("Standard Notification constructor failed:", e);
      return false;
    }
  },

  // Progressive enhancement: Schedule with TimestampTrigger if supported by browser, else fallback
  scheduleWithTrigger: async (
    title: string,
    triggerDate: Date,
    options: { body?: string; tag?: string; data?: any }
  ): Promise<boolean> => {
    const registration = await reminderService.getServiceWorkerRegistration();
    if (!registration) return false;

    // Check if experimental Notification Triggers API is available
    if ('showTrigger' in Notification.prototype && typeof (window as any).TimestampTrigger !== 'undefined') {
      try {
        const TimestampTriggerClass = (window as any).TimestampTrigger;
        await (registration as any).showNotification(title, {
          ...options,
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          showTrigger: new TimestampTriggerClass(triggerDate.getTime())
        });
        return true;
      } catch (e) {
        console.warn("TimestampTrigger failed, relying on periodic interval fallback:", e);
      }
    }

    // Post to service worker to schedule via delay if reasonably close (< 2 hours)
    const delayMs = triggerDate.getTime() - Date.now();
    if (delayMs > 0 && delayMs < 2 * 60 * 60 * 1000) {
      if (registration.active) {
        registration.active.postMessage({
          type: 'SCHEDULE_NOTIFICATION',
          payload: {
            title,
            options: { ...options, body: options.body || 'Scheduled Routine Reminder' },
            delayMs
          }
        });
      }
    }

    return false;
  },

  // Main Periodic Checker: Scans routine tasks and habits for due and missed reminders
  scanReminders: (
    data: LifeOSData,
    todayStr: string,
    onFireNotification?: (title: string, body: string, task: RoutineTask | Habit) => void,
    onMissedTaskDetected?: (task: RoutineTask) => void
  ): { dueCount: number; missedTasks: RoutineTask[] } => {
    // Check if reminders enabled globally in settings
    const remindersEnabled = data.settings?.reminders?.enabled !== false;
    if (!remindersEnabled) {
      return { dueCount: 0, missedTasks: [] };
    }

    const leadMinutes = data.settings?.reminders?.leadMinutes || 0;
    const notifiedIds = reminderService.getNotifiedIdsToday(todayStr);
    const now = new Date();
    const missedList: RoutineTask[] = [];
    let dueCount = 0;

    // 1. Scan Today's Daily Routine Tasks
    const routine = data.dailyRoutines?.[todayStr];
    if (routine && routine.tasks) {
      routine.tasks.forEach((task) => {
        if (!task.time) return;

        // Calculate target trigger date
        let targetDate = reminderService.parseTimeToDate(task.time, now);

        // Check if task has an active snooze timestamp
        if (task.snoozedUntil) {
          const snoozeDate = new Date(task.snoozedUntil);
          if (!isNaN(snoozeDate.getTime())) {
            targetDate = snoozeDate;
          }
        }

        const triggerTime = targetDate.getTime() - leadMinutes * 60 * 1000;
        const nowMs = now.getTime();
        const diffMinutes = (nowMs - triggerTime) / (60 * 1000);

        // A reminder is "DUE NOW" if:
        // Current time is between (triggerTime - 1 min) and (triggerTime + 10 mins)
        // Task is incomplete, not skipped, and not notified yet today
        const notifKey = `routine_${task.id}_${task.time}_${task.snoozedUntil || 'base'}`;
        const isDue = diffMinutes >= -1 && diffMinutes <= 10 && !task.completed && !task.skipped;

        if (isDue && !notifiedIds.has(notifKey)) {
          dueCount++;
          reminderService.markAsNotifiedToday(todayStr, notifKey);

          const title = `⏰ Routine Reminder: ${task.label}`;
          const body = leadMinutes > 0 
            ? `Starting in ${leadMinutes}m (${task.time}) • Priority: ${task.priority.toUpperCase()}`
            : `Scheduled for ${task.time} • Priority: ${task.priority.toUpperCase()}`;

          reminderService.sendNotification(title, {
            body,
            tag: `task-${task.id}`,
            data: { taskId: task.id, targetTab: 'dashboard' }
          });

          if (onFireNotification) {
            onFireNotification(title, body, task);
          }
        }

        // A task is "MISSED" if:
        // Scheduled time has passed by more than 15 minutes, not marked done, not skipped, and not currently snoozed into future
        const isPastDue = nowMs > targetDate.getTime() + 15 * 60 * 1000;
        const isSnoozedInFuture = task.snoozedUntil && new Date(task.snoozedUntil).getTime() > nowMs;

        if (isPastDue && !task.completed && !task.skipped && !isSnoozedInFuture) {
          missedList.push(task);
          if (onMissedTaskDetected && !task.missed) {
            onMissedTaskDetected(task);
          }
        }
      });
    }

    // 2. Scan Habits with times
    if (data.habits) {
      const todayLog = data.dailyLogs[todayStr];
      const completedHabitIds = todayLog?.habitsCompleted || [];

      data.habits.forEach((habit) => {
        if (!habit.time) return;

        const targetDate = reminderService.parseTimeToDate(habit.time, now);
        const triggerTime = targetDate.getTime() - leadMinutes * 60 * 1000;
        const nowMs = now.getTime();
        const diffMinutes = (nowMs - triggerTime) / (60 * 1000);

        const isCompleted = completedHabitIds.includes(habit.id);
        const notifKey = `habit_${habit.id}_${habit.time}`;
        const isDue = diffMinutes >= -1 && diffMinutes <= 10 && !isCompleted;

        if (isDue && !notifiedIds.has(notifKey)) {
          dueCount++;
          reminderService.markAsNotifiedToday(todayStr, notifKey);

          const title = `⚡ Habit Reminder: ${habit.label}`;
          const body = `Time to log your daily habit (${habit.time}) • Keep your ${habit.streak}-day streak alive!`;

          reminderService.sendNotification(title, {
            body,
            tag: `habit-${habit.id}`,
            data: { habitId: habit.id, targetTab: 'habits' }
          });

          if (onFireNotification) {
            onFireNotification(title, body, habit);
          }
        }
      });
    }

    return { dueCount, missedTasks: missedList };
  }
};

export default reminderService;
