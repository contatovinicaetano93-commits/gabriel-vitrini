import { afterEach, describe, expect, it } from 'vitest'
import {
  LOGIN_RATE_LIMIT,
  clientIpFromHeaders,
  consumeLoginAttempt,
  resetLoginRateLimitForTests,
} from './login-rate-limit'

afterEach(() => {
  resetLoginRateLimitForTests()
})

describe('login-rate-limit', () => {
  it('libera até MAX_ATTEMPTS e bloqueia depois', () => {
    const key = '1.2.3.4'
    for (let i = 0; i < LOGIN_RATE_LIMIT.MAX_ATTEMPTS; i++) {
      expect(consumeLoginAttempt(key).allowed).toBe(true)
    }
    const blocked = consumeLoginAttempt(key)
    expect(blocked.allowed).toBe(false)
    expect(blocked.retryAfterSec).toBeGreaterThan(0)
  })

  it('isola chaves por IP', () => {
    for (let i = 0; i < LOGIN_RATE_LIMIT.MAX_ATTEMPTS; i++) {
      consumeLoginAttempt('10.0.0.1')
    }
    expect(consumeLoginAttempt('10.0.0.1').allowed).toBe(false)
    expect(consumeLoginAttempt('10.0.0.2').allowed).toBe(true)
  })

  it('lê x-forwarded-for', () => {
    const ip = clientIpFromHeaders({
      get: (name) => (name === 'x-forwarded-for' ? '203.0.113.9, 10.0.0.1' : null),
    })
    expect(ip).toBe('203.0.113.9')
  })
})
