import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import type { NextRequest } from 'next/server'
import { isTelegramChatAllowed, verifyTelegramWebhook, verifyWhatsAppWebhook } from '@/lib/webhooks'

function mockReq(headers: Record<string, string> = {}) {
  const normalized = Object.fromEntries(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
  )
  return {
    headers: {
      get: (name: string) => normalized[name.toLowerCase()] ?? null,
    },
    nextUrl: { searchParams: new URLSearchParams() },
  } as unknown as NextRequest
}

describe('webhook auth', () => {
  const env = process.env

  beforeEach(() => {
    process.env = { ...env, NODE_ENV: 'production' }
    delete process.env.WHATSAPP_WEBHOOK_SECRET
    delete process.env.WHATSAPP_APP_SECRET
  })

  afterEach(() => {
    process.env = env
  })

  it('bloqueia WhatsApp em produção sem app secret nem webhook secret', () => {
    const result = verifyWhatsAppWebhook(mockReq())
    expect(result.ok).toBe(false)
  })

  it('libera verificação por header quando App Secret cuida da assinatura na route', () => {
    process.env.WHATSAPP_APP_SECRET = 'meta-app-secret'
    const result = verifyWhatsAppWebhook(mockReq())
    expect(result.ok).toBe(true)
  })

  it('aceita WhatsApp com secret de header correto', () => {
    process.env.WHATSAPP_WEBHOOK_SECRET = 'abc'
    const result = verifyWhatsAppWebhook(mockReq({ 'x-webhook-secret': 'abc' }))
    expect(result.ok).toBe(true)
  })

  it('bloqueia Telegram chat fora da allowlist', () => {
    process.env.TELEGRAM_STAFF_CHAT_IDS = '111,222'
    const result = isTelegramChatAllowed(999)
    expect(result.ok).toBe(false)
  })

  it('aceita Telegram chat na allowlist', () => {
    process.env.TELEGRAM_STAFF_CHAT_IDS = '111,222'
    const result = isTelegramChatAllowed(222)
    expect(result.ok).toBe(true)
  })

  it('rejeita Telegram webhook com secret errado', () => {
    process.env.TELEGRAM_WEBHOOK_SECRET = 'real'
    const result = verifyTelegramWebhook(mockReq({ 'x-telegram-bot-api-secret-token': 'wrong' }))
    expect(result.ok).toBe(false)
  })
})
