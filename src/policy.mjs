import { MINUTE, earlyMorning } from './intent.mjs';

export const POLICY_VERSION = '1.0.0';
const intersects = (start, end, item) => start < item.end && item.start < end;

export function decide({ now, task, preferences, calendar, lastReminder, channel = 'feishu' }) {
  const plan = task.plan;
  if (task.status !== 'planned' || !plan) return { action: 'silent', reason: 'task_inactive' };
  if (channel === 'feishu' && !plan.notify) return { action: 'silent', reason: 'no_notification_consent' };
  if (now < plan.start) return { action: 'silent', reason: 'before_window' };
  const end = now + plan.minutes * MINUTE;
  if (end > plan.end) return { action: 'silent', reason: 'window_expired' };
  if (preferences.some(pref => pref.kind === 'today' && now < pref.end)) {
    return { action: 'silent', reason: 'paused_today' };
  }
  if (channel === 'feishu' && preferences.some(pref => pref.kind === 'lunch')) {
    const day = earlyMorning(now);
    if (intersects(now, end, { start: day + 12 * 60 * MINUTE, end: day + 14 * 60 * MINUTE })) {
      return { action: 'silent', reason: 'quiet_hours' };
    }
  }
  if (channel === 'feishu' && plan.mode === 'window' && lastReminder != null && now < lastReminder + 15 * MINUTE) {
    return { action: 'silent', reason: 'recent_reminder' };
  }
  if (!calendar?.ok || calendar.start > now || calendar.end < end) {
    return { action: 'silent', reason: 'calendar_unavailable' };
  }
  if (calendar.busy.some(item => intersects(now, end, item))) {
    return { action: 'silent', reason: 'calendar_busy' };
  }
  return { action: channel === 'folio' ? 'surface' : 'notify',
    reason: plan.mode === 'appointment' ? 'appointment' : 'authorized_calendar_window' };
}
