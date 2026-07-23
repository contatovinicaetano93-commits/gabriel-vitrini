import { createHmac } from 'crypto'
import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { cloudApiPhone, verifyWhatsAppCloudSignature } from './adapter'

describe('WhatsApp Cloud adapter helpers', () => {
  const env = process.env

  beforeEach(() => {
    process.env = { ...env }
  })

  afterEach(() => {
    process.env = env
  })

  it('cloudApiPhone strips non-digits', () => {
    expect(cloudApiPhone('+55 (11) 99999-9999')).toMatch(/^55/)
    expect(cloudApiPhone('+55 (11) 99999-9999').replace(/\D/g, '').length).toBeGreaterThanOrEqual(12)
  })

  it('verifyWhatsAppCloudSignature accepts valid hmac', () => {
    process.env.WHATSAPP_APP_SECRET = 'test-secret'
    const raw = '{"object":"whatsapp_business_account"}'
    const sig = 'sha256=' + createHmac('sha256', 'test-secret').update(raw, 'utf8').digest('hex')
    expect(verifyWhatsAppCloudSignature(raw, sig)).toBe(true)
    expect(verifyWhatsAppCloudSignature(raw, 'sha256=deadbeef')).toBe(false)
    expect(verifyWhatsAppCloudSignature(raw, null)).toBe(false)
  })
})
