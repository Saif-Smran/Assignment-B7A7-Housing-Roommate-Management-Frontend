export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const requestTimestamps = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 2000;

export const CHAT_RATE_LIMIT = {
  limit: 20,
  windowMs: 10 * 60 * 1000,
} as const;

export const DEMO_LOGIN_RATE_LIMIT = {
  limit: 15,
  windowMs: 10 * 60 * 1000,
} as const;

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

function pruneStaleBuckets(cutoff: number): void {
  for (const [bucketKey, timestamps] of requestTimestamps.entries()) {
    const recent = timestamps.filter((ts) => ts > cutoff);
    if (recent.length === 0) {
      requestTimestamps.delete(bucketKey);
    } else {
      requestTimestamps.set(bucketKey, recent);
    }
  }
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  const cutoff = now - windowMs;

  if (requestTimestamps.size > MAX_TRACKED_KEYS) {
    pruneStaleBuckets(cutoff);
  }

  const existing = requestTimestamps.get(key) ?? [];
  const activeTimestamps = existing.filter((ts) => ts > cutoff);

  if (activeTimestamps.length >= limit) {
    const oldestTimestamp = activeTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestTimestamp + windowMs - now) / 1000),
    );
    requestTimestamps.set(key, activeTimestamps);
    return { allowed: false, retryAfterSeconds };
  }

  activeTimestamps.push(now);
  requestTimestamps.set(key, activeTimestamps);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimiter(): void {
  requestTimestamps.clear();
}
