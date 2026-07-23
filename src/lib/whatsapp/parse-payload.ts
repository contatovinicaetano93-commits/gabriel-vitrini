import { normalizePhone } from '@/lib/avec/normalize'

function pickText(msg: Record<string, unknown> | undefined): string | null {
  if (!msg) return null
  if (typeof msg.conversation === 'string' && msg.conversation.trim()) return msg.conversation.trim()
  const ext = msg.extendedTextMessage as Record<string, unknown> | undefined
  if (typeof ext?.text === 'string' && ext.text.trim()) return ext.text.trim()
  const img = msg.imageMessage as Record<string, unknown> | undefined
  if (typeof img?.caption === 'string' && img.caption.trim()) return img.caption.trim()
  const btn = msg.buttonsResponseMessage as Record<string, unknown> | undefined
  const selected = btn?.selectedButtonId ?? btn?.selectedDisplayText
  if (typeof selected === 'string' && selected.trim()) return selected.trim()
  return null
}

function jidToPhone(jid: string): string | null {
  const digits = jid.split('@')[0]?.replace(/\D/g, '') ?? ''
  return normalizePhone(digits)
}

function isFromMe(data: Record<string, unknown>): boolean {
  const key = data.key as Record<string, unknown> | undefined
  return key?.fromMe === true || data.fromMe === true
}

function asPhone(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const normalized = normalizePhone(value)
  if (normalized) return normalized
  const digits = value.replace(/\D/g, '')
  return digits.length >= 10 ? digits : null
}

function asText(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  return value.trim()
}

/** Payload WhatsApp Cloud API (Meta webhook). */
function parseCloudApiPayload(b: Record<string, unknown>): { from: string; text: string } | null {
  const entry = Array.isArray(b.entry) ? (b.entry[0] as Record<string, unknown> | undefined) : undefined
  const changes = entry && Array.isArray(entry.changes) ? entry.changes : undefined
  const change = changes?.[0] as Record<string, unknown> | undefined
  const value = (change?.value ?? b.value) as Record<string, unknown> | undefined
  if (!value || typeof value !== 'object') return null

  const messages = value.messages as unknown[] | undefined
  const msg = messages?.[0] as Record<string, unknown> | undefined
  if (!msg || typeof msg !== 'object') return null

  // statuses / echoes — ignorar
  if (msg.type === 'system' || value.statuses) {
    // still allow if there's a real user message
  }

  const from = asPhone(msg.from)
  if (!from) return null

  let text: string | null = null
  const type = typeof msg.type === 'string' ? msg.type : ''
  if (type === 'text') {
    text = asText((msg.text as Record<string, unknown> | undefined)?.body)
  } else if (type === 'button') {
    text =
      asText((msg.button as Record<string, unknown> | undefined)?.text) ||
      asText((msg.button as Record<string, unknown> | undefined)?.payload)
  } else if (type === 'interactive') {
    const interactive = msg.interactive as Record<string, unknown> | undefined
    const buttonReply = interactive?.button_reply as Record<string, unknown> | undefined
    const listReply = interactive?.list_reply as Record<string, unknown> | undefined
    text =
      asText(buttonReply?.title) ||
      asText(buttonReply?.id) ||
      asText(listReply?.title) ||
      asText(listReply?.id)
  } else if (type === 'image' || type === 'document' || type === 'video') {
    const media = msg[type] as Record<string, unknown> | undefined
    text = asText(media?.caption) || `[${type}]`
  }

  if (!text) return null
  return { from, text }
}

/**
 * Aceita:
 * - WhatsApp Cloud API (Meta) webhook
 * - payload simples `{ from, text }`
 * - legado Evolution (remoteJid) — ainda parseado por compatibilidade
 */
export function parseWhatsAppPayload(body: unknown): { from: string; text: string } | null {
  if (!body || typeof body !== 'object') return null
  const b = body as Record<string, unknown>

  if (b.fromMe === true) return null

  const cloud = parseCloudApiPayload(b)
  if (cloud) return cloud

  if (typeof b.from === 'string' && typeof b.text === 'string') {
    const phone = normalizePhone(b.from) ?? b.from
    return { from: phone, text: b.text.trim() }
  }

  const data = (b.data ?? b.message ?? b) as Record<string, unknown>
  if (data && typeof data === 'object') {
    if (isFromMe(data)) return null

    const key = data.key as Record<string, unknown> | undefined
    const jid = (key?.remoteJid ?? data.remoteJid ?? data.from) as string | undefined
    const msg = (data.message ?? data) as Record<string, unknown>
    const text = pickText(msg)
    if (jid && text) {
      const phone = jidToPhone(jid)
      if (phone) return { from: phone, text }
    }
  }

  const messages = b.messages as unknown[] | undefined
  if (Array.isArray(messages) && messages[0] && typeof messages[0] === 'object') {
    // Cloud-style nested without entry wrapper
    const nested = parseCloudApiPayload({ entry: [{ changes: [{ value: b }] }] })
    if (nested) return nested
    return parseWhatsAppPayload(messages[0])
  }

  return null
}
