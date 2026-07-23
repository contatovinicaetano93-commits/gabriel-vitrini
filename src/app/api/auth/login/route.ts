import { NextRequest } from 'next/server'
import { ok, err } from '@/lib/api-response'
import {
  AUTH_COOKIE,
  SESSION_MAX_AGE_SEC,
  createSessionToken,
  getAdminUser,
  isAuthEnabled,
  validateCredentials,
} from '@/lib/auth'
import { LoginRequestSchema } from '@/lib/schemas'
import { clientIpFromHeaders, consumeLoginAttempt } from '@/lib/login-rate-limit'
import { isProduction } from '@/lib/env'

export async function POST(req: NextRequest) {
  if (!isAuthEnabled()) {
    if (isProduction()) {
      return err('Auth não configurado — defina ROM_ADMIN_PASSWORD', 503)
    }
    return ok({ auth: 'disabled', role: 'admin', can_view_revenue: true })
  }

  const ip = clientIpFromHeaders(req.headers)
  const limit = consumeLoginAttempt(`login:${ip}`)
  if (!limit.allowed) {
    return err(`Muitas tentativas. Tente de novo em ${limit.retryAfterSec}s.`, 429)
  }

  const body = await req.json().catch(() => null)

  const validation = LoginRequestSchema.safeParse(body)
  if (!validation.success) {
    return err(validation.error.issues[0]?.message || 'Dados inválidos', 400)
  }

  const { user: parsedUser, password, token: legacyToken } = validation.data

  const user = parsedUser || getAdminUser()
  const pass = password || legacyToken || ''
  const hit = pass ? validateCredentials(user, pass) : null

  if (!hit) {
    return err('Usuário ou senha incorretos', 401)
  }

  const token = await createSessionToken(hit.user, hit.role)
  if (!token) {
    return err('Auth mal configurado — defina ROM_SESSION_SECRET ou CRON_SECRET', 503)
  }

  const res = ok({
    auth: 'ok',
    user: hit.user,
    role: hit.role,
    can_view_revenue: hit.role === 'admin',
  })
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  })
  return res
}
