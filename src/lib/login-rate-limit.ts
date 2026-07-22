/**
 * Rate limit in-memory para /api/auth/login.
 * Em serverless cada isolate tem seu mapa — ainda reduz spray/brute force casual.
 */

export interface LoginRateLimitResult {
  allowed: boolean
  retryAfterSec: number
  remaining: number
}

const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 10

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

function prune(now: number) {
  if (buckets.size < 500) return
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key)
  }
}

export function clientIpFromHeaders(headers: {
  get(name: string): string | null
}): string {
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded
  const real = headers.get('x-real-ip')?.trim()
  if (real) return real
  return 'unknown'
}

/** Registra tentativa e retorna se ainda pode tentar. */
export function consumeLoginAttempt(key: string, now = Date.now()): LoginRateLimitResult {
  prune(now)
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, retryAfterSec: 0, remaining: MAX_ATTEMPTS - 1 }
  }
  bucket.count += 1
  const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
  if (bucket.count > MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec, remaining: 0 }
  }
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, MAX_ATTEMPTS - bucket.count),
  }
}

/** Só para testes. */
export function resetLoginRateLimitForTests() {
  buckets.clear()
}

export const LOGIN_RATE_LIMIT = { WINDOW_MS, MAX_ATTEMPTS } as const
