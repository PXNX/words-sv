import { createHash } from 'node:crypto';
import { sendNotification, setVapidDetails } from 'web-push';

/** A Web Push subscription as the browser hands it to `pushManager.subscribe()`. */
export interface PushSubscriptionJson {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

export function endpointHash(endpoint: string) {
  return createHash('sha256').update(endpoint).digest('hex');
}

// The browsers' push services. The server POSTs to whatever endpoint a device hands in, so anything
// else (an internal host, an IP address, another port) is refused rather than fetched.
const PUSH_HOSTS = new Set(['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com']);
const PUSH_HOST_SUFFIXES = ['.push.services.mozilla.com', '.notify.windows.com', '.push.apple.com'];

/** Whether an endpoint is https on the default port at a known push service, by name, not by IP. */
export function isPushServiceEndpoint(endpoint: string): boolean {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.port !== '' || url.username || url.password) return false;
  const host = url.hostname;
  // IPv6 literals keep their brackets in `hostname`; an IPv4 literal is all digits and dots.
  if (host.startsWith('[') || /^[\d.]+$/u.test(host)) return false;
  return PUSH_HOSTS.has(host) || PUSH_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

export function normalizeSubscription(value: unknown): PushSubscriptionJson | null {
  const subscription = value as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null | undefined;
  const endpoint = typeof subscription?.endpoint === 'string' ? subscription.endpoint : '';
  const p256dh = typeof subscription?.keys?.p256dh === 'string' ? subscription.keys.p256dh : '';
  const auth = typeof subscription?.keys?.auth === 'string' ? subscription.keys.auth : '';
  if (!isPushServiceEndpoint(endpoint) || p256dh.length < 32 || auth.length < 8) return null;
  return { endpoint, keys: { p256dh, auth } };
}

export async function sendPush(subscription: PushSubscriptionJson, payload: Record<string, unknown>) {
  const { VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
  if (!VAPID_SUBJECT || !VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) throw new Error('vapid_not_configured');
  // A subscription stored before the push-service check: 410 makes the reminder job turn it off.
  if (!isPushServiceEndpoint(subscription.endpoint))
    throw Object.assign(new Error('push_endpoint_not_allowed'), { statusCode: 410 });
  setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  return sendNotification(subscription, JSON.stringify(payload), { TTL: 60 * 60, urgency: 'high' });
}
