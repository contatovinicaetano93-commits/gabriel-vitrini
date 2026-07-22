import { afterEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_SHARED_PASSWORD,
  canViewRevenue,
  createSessionToken,
  getAdminPassword,
  isAuthEnabled,
  isAuthorized,
  isStaffAuthConfigured,
  validateCredentials,
} from '@/lib/auth'
import { NextRequest } from 'next/server'

const ENV_KEYS = [
  'ROM_ADMIN_USER',
  'ROM_ADMIN_PASSWORD',
  'ROM_ACCESS_TOKEN',
  'ROM_STAFF_USER',
  'ROM_STAFF_PASSWORD',
  'ROM_FINANCE_USER',
  'ROM_FINANCE_PASSWORD',
  'ROM_STOCK_USER',
  'ROM_STOCK_PASSWORD',
  'ROM_PANEL',
  'NEXT_PUBLIC_ROM_PANEL',
  'ROM_SESSION_SECRET',
  'CRON_SECRET',
  'VERCEL_ENV',
] as const

const snapshot = new Map<string, string | undefined>()

function setEnv(vars: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>>) {
  for (const key of ENV_KEYS) {
    if (!snapshot.has(key)) snapshot.set(key, process.env[key])
    const value = vars[key]
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    const prev = snapshot.get(key)
    if (prev === undefined) delete process.env[key]
    else process.env[key] = prev
  }
  snapshot.clear()
})

describe('auth dual login', () => {
  it('env tem prioridade sobre o fallback Senha@123', () => {
    setEnv({
      ROM_ADMIN_USER: 'ADMIN-VITRINI',
      ROM_ADMIN_PASSWORD: 'senha-forte-admin',
      ROM_STAFF_USER: 'EQUIPE-VITRINI',
      ROM_STAFF_PASSWORD: 'senha-forte-staff',
      ROM_PANEL: 'vitrini',
      NEXT_PUBLIC_ROM_PANEL: 'vitrini',
      ROM_SESSION_SECRET: 'session-secret-test',
    })

    expect(getAdminPassword()).toBe('senha-forte-admin')
    expect(validateCredentials('ADMIN-VITRINI', 'senha-forte-admin')).toEqual({
      user: 'ADMIN-VITRINI',
      role: 'admin',
    })
    expect(validateCredentials('ADMIN-VITRINI', DEFAULT_SHARED_PASSWORD)).toBeNull()
  })

  it('sem env de senha, mantém fallback Senha@123 (transição)', () => {
    setEnv({
      ROM_ADMIN_USER: undefined,
      ROM_ADMIN_PASSWORD: undefined,
      ROM_ACCESS_TOKEN: undefined,
      ROM_STAFF_USER: undefined,
      ROM_STAFF_PASSWORD: undefined,
      ROM_FINANCE_USER: undefined,
      ROM_FINANCE_PASSWORD: undefined,
      ROM_STOCK_USER: undefined,
      ROM_STOCK_PASSWORD: undefined,
      ROM_PANEL: 'vitrini',
      NEXT_PUBLIC_ROM_PANEL: 'vitrini',
      ROM_SESSION_SECRET: 'session-secret-test',
    })

    expect(isAuthEnabled()).toBe(true)
    expect(validateCredentials('ADMIN-VITRINI', DEFAULT_SHARED_PASSWORD)).toEqual({
      user: 'ADMIN-VITRINI',
      role: 'admin',
    })
    expect(validateCredentials('EQUIPE-VITRINI', DEFAULT_SHARED_PASSWORD)?.role).toBe('staff')
  })

  it('valida admin e staff com roles e senhas distintas do env', () => {
    setEnv({
      ROM_ADMIN_USER: 'ADMIN-BRASIL',
      ROM_ADMIN_PASSWORD: 'Senha@brasil',
      ROM_STAFF_USER: 'FUNC-BRASIL',
      ROM_STAFF_PASSWORD: 'Senha@func',
      ROM_PANEL: 'brasil',
      NEXT_PUBLIC_ROM_PANEL: 'brasil',
      ROM_SESSION_SECRET: 'session-secret-test',
    })

    expect(isAuthEnabled()).toBe(true)
    expect(isStaffAuthConfigured()).toBe(true)
    expect(validateCredentials('ADMIN-BRASIL', 'Senha@brasil')).toEqual({
      user: 'ADMIN-BRASIL',
      role: 'admin',
    })
    expect(validateCredentials('FUNC-BRASIL', 'Senha@func')).toEqual({
      user: 'FUNC-BRASIL',
      role: 'staff',
    })
    expect(validateCredentials('admin-brasil', 'Senha@brasil')).toEqual({
      user: 'ADMIN-BRASIL',
      role: 'admin',
    })
    expect(validateCredentials('FUNC-BRASIL', 'Senha@brasil')).toBeNull()
    expect(canViewRevenue('admin')).toBe(true)
    expect(canViewRevenue('staff')).toBe(false)
  })

  it('gera tokens de sessão diferentes por role', async () => {
    setEnv({
      ROM_ADMIN_USER: 'admin',
      ROM_ADMIN_PASSWORD: 'admin-pass',
      ROM_STAFF_USER: 'staff',
      ROM_STAFF_PASSWORD: 'staff-pass',
      ROM_SESSION_SECRET: 'session-secret-test',
    })

    const adminTok = await createSessionToken('admin', 'admin')
    const staffTok = await createSessionToken('staff', 'staff')
    expect(adminTok).toHaveLength(64)
    expect(staffTok).toHaveLength(64)
    expect(adminTok).not.toEqual(staffTok)
  })

  it('não aceita Bearer com senha de login — só CRON_SECRET', async () => {
    setEnv({
      ROM_ADMIN_USER: 'ADMIN-VITRINI',
      ROM_ADMIN_PASSWORD: 'senha-forte-admin',
      ROM_SESSION_SECRET: 'session-secret-test',
      CRON_SECRET: 'cron-secret-xyz',
      VERCEL_ENV: 'production',
    })

    const withPassword = new NextRequest('https://example.com/api/avec/sync', {
      headers: { authorization: 'Bearer senha-forte-admin' },
    })
    expect(await isAuthorized(withPassword, { allowHeaderTokens: true })).toBe(false)

    const withDefault = new NextRequest('https://example.com/api/avec/sync', {
      headers: { authorization: `Bearer ${DEFAULT_SHARED_PASSWORD}` },
    })
    expect(await isAuthorized(withDefault, { allowHeaderTokens: true })).toBe(false)

    const withCron = new NextRequest('https://example.com/api/avec/sync', {
      headers: { authorization: 'Bearer cron-secret-xyz' },
    })
    expect(await isAuthorized(withCron, { allowHeaderTokens: true })).toBe(true)
  })
})
