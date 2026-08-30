// Service Worker for LifeOS Self-Tracker
const CACHE_NAME = 'lifeos-cache-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Network-falling-back-to-cache strategy for assets
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.headers.get('accept')?.includes('text/html')) {
            return caches.match('/');
          }
        });
      })
  );
});

// Real Notification Events Handling
self.addEventListener('message', (event) => {
  if (!event.data) return;

  const { type, payload } = event.data;

  if (type === 'SHOW_NOTIFICATION') {
    const { title, options } = payload;
    const notificationOptions = {
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      vibrate: [200, 100, 200],
      tag: options?.tag || `reminder-${Date.now()}`,
      renotify: true,
      data: options?.data || {},
      actions: [
        { action: 'snooze', title: '💤 Snooze 10m' },
        { action: 'done', title: '✅ Mark Done' }
      ],
      ...options
    };

    self.registration.showNotification(title || 'LifeOS Reminder', notificationOptions);
  }

  if (type === 'SCHEDULE_NOTIFICATION') {
    const { title, options, delayMs } = payload;
    if (delayMs && delayMs > 0) {
      setTimeout(() => {
        self.registration.showNotification(title || 'LifeOS Reminder', {
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          vibrate: [200, 100, 200],
          tag: options?.tag || `reminder-${Date.now()}`,
          renotify: true,
          data: options?.data || {},
          actions: [
            { action: 'snooze', title: '💤 Snooze 10m' },
            { action: 'done', title: '✅ Mark Done' }
          ],
          ...options
        });
      }, delayMs);
    }
  }
});

// Click & Action handlers on notifications
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const action = event.action;

  // Handle Snooze action from notification button
  if (action === 'snooze') {
    // Schedule another reminder in 10 minutes
    setTimeout(() => {
      self.registration.showNotification(
        `[Snoozed] ${event.notification.title.replace('[Snoozed] ', '')}`,
        {
          body: event.notification.body || 'Snoozed routine reminder is due now.',
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          tag: `snoozed-${notifData.taskId || Date.now()}`,
          data: notifData,
          actions: [
            { action: 'snooze', title: '💤 Snooze 10m' },
            { action: 'done', title: '✅ Mark Done' }
          ]
        }
      );
    }, 10 * 60 * 1000); // 10 minutes

    // Broadcast snooze event to clients
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      clientList.forEach((client) => {
        client.postMessage({
          type: 'NOTIFICATION_ACTION_SNOOZE',
          taskId: notifData.taskId,
          habitId: notifData.habitId,
          title: event.notification.title
        });
      });
    });
    return;
  }

  // Handle Done action from notification button
  if (action === 'done') {
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      clientList.forEach((client) => {
        client.postMessage({
          type: 'NOTIFICATION_ACTION_DONE',
          taskId: notifData.taskId,
          habitId: notifData.habitId,
          title: event.notification.title
        });
      });
    });
    return;
  }

  // Regular click: open / focus application
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // If a window client is already open, focus it and notify it
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'NOTIFICATION_CLICKED',
            taskId: notifData.taskId,
            habitId: notifData.habitId,
            targetTab: notifData.targetTab || 'dashboard'
          });
          return client.focus();
        }
      }
      // If no window is open, open a new one
      if (self.clients.openWindow) {
        const urlToOpen = notifData.targetTab ? `/?tab=${notifData.targetTab}` : '/';
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});
