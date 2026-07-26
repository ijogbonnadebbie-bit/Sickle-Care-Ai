import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNotificationDigest, shouldRespectQuietHours } from './notificationWorkflow';

test('buildNotificationDigest groups unread notifications by priority', () => {
  const digest = buildNotificationDigest([
    { id: '1', title: 'Take meds', message: 'Take your dose', timestamp: 'now', type: 'medication', read: false, priority: 'high', channel: 'in_app', source: 'automation' },
    { id: '2', title: 'Hydration reminder', message: 'Drink water', timestamp: 'now', type: 'hydration', read: true, priority: 'medium', channel: 'push', source: 'system' },
    { id: '3', title: 'Emergency alert', message: 'Seek care', timestamp: 'now', type: 'emergency', read: false, priority: 'urgent', channel: 'push', source: 'ai' },
  ] as any);

  assert.equal(digest.unreadCount, 2);
  assert.equal(digest.priorityBreakdown.urgent, 1);
  assert.equal(digest.priorityBreakdown.high, 1);
  assert.equal(digest.priorityBreakdown.medium, 1);
});

test('quiet hours block non-urgent notifications outside the allowed window', () => {
  const blocked = shouldRespectQuietHours({
    time: '23:15',
    quietHours: { start: '22:00', end: '06:00' },
    priority: 'medium',
  });

  assert.equal(blocked, true);
});

test('urgent notifications bypass quiet hours', () => {
  const allowed = shouldRespectQuietHours({
    time: '23:15',
    quietHours: { start: '22:00', end: '06:00' },
    priority: 'urgent',
  });

  assert.equal(allowed, false);
});
