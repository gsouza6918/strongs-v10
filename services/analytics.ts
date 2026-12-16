import { ref, runTransaction, set, push, query, limitToLast, get } from 'firebase/database';
import { db, isConfigured } from './firebase';
import {
  AnalyticsEvent,
  AnalyticsEventType,
  DeviceCategory,
  SecurityAuditEvent,
  SecurityEventSeverity,
  User,
  UserActivitySummary,
} from '../types';
import { generateSafeId, sanitizeText } from '../utils/security';

const VISITOR_KEY = 'sb_analytics_visitor_id';
const SESSION_KEY = 'sb_analytics_session_id';
const DAILY_VISIT_PREFIX = 'sb_analytics_day_';

export const getDateKey = (date = new Date()): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getDeviceCategory = (): DeviceCategory => {
  if (typeof window === 'undefined') return 'Desktop';
  const width = window.innerWidth;
  if (width < 768) return 'Mobile';
  if (width < 1024) return 'Tablet';
  return 'Desktop';
};

export const getVisitorId = (): string => {
  if (typeof window === 'undefined') return 'server';
  let vid = localStorage.getItem(VISITOR_KEY);
  if (!vid) {
    vid = generateSafeId('vis');
    localStorage.setItem(VISITOR_KEY, vid);
  }
  return vid;
};

export const getSessionId = (): { sessionId: string; isNewSession: boolean } => {
  if (typeof window === 'undefined') return { sessionId: 'server', isNewSession: false };
  let sid = sessionStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = generateSafeId('ses');
    sessionStorage.setItem(SESSION_KEY, sid);
    return { sessionId: sid, isNewSession: true };
  }
  return { sessionId: sid, isNewSession: false };
};

const isFirstVisitToday = (dateKey: string): boolean => {
  if (typeof window === 'undefined') return false;
  const key = `${DAILY_VISIT_PREFIX}${dateKey}`;
  if (localStorage.getItem(key)) return false;
  localStorage.setItem(key, '1');
  return true;
};

const sanitizeKey = (key: string): string =>
  key.replace(/[.#$\[\]\/]/g, '_').slice(0, 60) || 'unknown';

interface TrackParams {
  type: AnalyticsEventType;
  page: string;
  label: string;
  user?: User | null;
  metadata?: Record<string, string | number | boolean>;
}

// Track last event to avoid accidental duplicate spam within 500ms
let lastEventSig = '';
let lastEventTime = 0;

export const trackEvent = async ({
  type,
  page,
  label,
  user,
  metadata,
}: TrackParams): Promise<void> => {
  if (!isConfigured || !db || typeof window === 'undefined') return;

  const now = Date.now();
  const sig = `${type}:${page}:${label}`;
  if (sig === lastEventSig && now - lastEventTime < 500) return;
  lastEventSig = sig;
  lastEventTime = now;

  try {
    const dateKey = getDateKey(new Date(now));
    const hourKey = String(new Date(now).getHours()).padStart(2, '0');
    const device = getDeviceCategory();
    const visitorId = getVisitorId();
    const { sessionId, isNewSession } = getSessionId();
    const actorId = sanitizeKey(user ? `u_${user.id}` : visitorId);
    const actorName = user ? sanitizeText(user.name || user.username, 60) : `Visitante ${visitorId.slice(-5).toUpperCase()}`;
    const safePage = sanitizeKey(page);
    const safeLabel = sanitizeText(label, 140);
    const isPageView = type === 'PAGE_VIEW';
    const isNewDailyVisitor = isFirstVisitToday(dateKey);

    const eventId = generateSafeId('ev');
    const eventPayload: AnalyticsEvent = {
      id: eventId,
      timestamp: now,
      dateKey,
      actorId,
      ...(user?.id ? { userId: user.id } : {}),
      actorName,
      ...(user?.email ? { actorEmail: user.email } : {}),
      isGuest: !user,
      type,
      page: safePage,
      label: safeLabel,
      ...(metadata ? { metadata } : {}),
      device,
      sessionId,
    };

    // 1. Update Daily Aggregates atomically
    const dailyRef = ref(db, `strongs_db/analytics/daily/${dateKey}`);
    await runTransaction(dailyRef, (current) => {
      const base = current || {
        dateKey,
        pageViews: 0,
        uniqueVisitors: 0,
        actions: 0,
        byPage: {},
        byDevice: {},
        byHour: {},
      };
      if (isPageView) {
        base.pageViews = (base.pageViews || 0) + 1;
        base.byPage = base.byPage || {};
        base.byPage[safePage] = (base.byPage[safePage] || 0) + 1;
        base.byHour = base.byHour || {};
        base.byHour[hourKey] = (base.byHour[hourKey] || 0) + 1;
      } else {
        base.actions = (base.actions || 0) + 1;
      }
      if (isNewDailyVisitor) {
        base.uniqueVisitors = (base.uniqueVisitors || 0) + 1;
        base.byDevice = base.byDevice || {};
        base.byDevice[device] = (base.byDevice[device] || 0) + 1;
      }
      return base;
    });

    // 2. Update Per-Actor Profile / Journey Dossier
    const profileRef = ref(db, `strongs_db/analytics/profiles/${actorId}`);
    await runTransaction(profileRef, (current) => {
      const prev: UserActivitySummary = current || {
        actorId,
        ...(user?.id ? { userId: user.id } : {}),
        actorName,
        ...(user?.email ? { actorEmail: user.email } : {}),
        isGuest: !user,
        device,
        firstSeen: now,
        lastSeen: now,
        totalSessions: 1,
        totalPageViews: 0,
        totalActions: 0,
        lastPage: safePage,
        pageCounts: {},
        recentActions: [],
      };

      prev.actorName = actorName;
      if (user?.id) prev.userId = user.id;
      if (user?.email) prev.actorEmail = user.email;
      prev.isGuest = !user;
      prev.device = device;
      prev.lastSeen = now;
      prev.lastPage = safePage;
      if (isNewSession && current) {
        prev.totalSessions = (prev.totalSessions || 1) + 1;
      }
      if (isPageView) {
        prev.totalPageViews = (prev.totalPageViews || 0) + 1;
        prev.pageCounts = prev.pageCounts || {};
        prev.pageCounts[safePage] = (prev.pageCounts[safePage] || 0) + 1;
      } else {
        prev.totalActions = (prev.totalActions || 0) + 1;
      }

      const actions = Array.isArray(prev.recentActions) ? prev.recentActions : [];
      actions.unshift({
        timestamp: now,
        type,
        page: safePage,
        label: safeLabel,
      });
      prev.recentActions = actions.slice(0, 40);
      return prev;
    });

    // 3. Append to rolling recent event feed (capped to 250 entries)
    const eventsRef = ref(db, 'strongs_db/analytics/events');
    const newEvRef = push(eventsRef);
    await set(newEvRef, eventPayload);

    // Light probabilistic pruning (1 in 15 writes) to keep RTDB fast and bounded
    if (Math.random() < 0.07) {
      const snap = await get(query(eventsRef, limitToLast(260)));
      const val = snap.val();
      if (val) {
        const keys = Object.keys(val);
        if (keys.length > 220) {
          const trimmed: Record<string, AnalyticsEvent> = {};
          keys.slice(-200).forEach((k) => {
            trimmed[k] = val[k];
          });
          await set(eventsRef, trimmed);
        }
      }
    }
  } catch (err) {
    // Analytics should never break user UX
    console.debug('Analytics write skipped:', err);
  }
};

export const logSecurityEvent = async (params: {
  action: string;
  severity: SecurityEventSeverity;
  details: string;
  actorName?: string;
  actorEmail?: string;
  actorId?: string;
}): Promise<void> => {
  if (!isConfigured || !db) return;
  try {
    const logsRef = ref(db, 'strongs_db/securityLogs');
    const snap = await get(logsRef);
    const existing: SecurityAuditEvent[] = Array.isArray(snap.val())
      ? snap.val().filter(Boolean)
      : snap.val()
      ? Object.values(snap.val())
      : [];

    const entry: SecurityAuditEvent = {
      id: generateSafeId('sec'),
      timestamp: Date.now(),
      action: sanitizeText(params.action, 80),
      severity: params.severity,
      details: sanitizeText(params.details, 220),
      ...(params.actorName ? { actorName: sanitizeText(params.actorName, 60) } : {}),
      ...(params.actorEmail ? { actorEmail: sanitizeText(params.actorEmail, 100) } : {}),
      ...(params.actorId ? { actorId: sanitizeText(params.actorId, 60) } : {}),
    };

    const next = [entry, ...existing].slice(0, 150);
    await set(logsRef, next);
  } catch (err) {
    console.debug('Security log skipped:', err);
  }
};
