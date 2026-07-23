import { NextRequest, NextResponse } from 'next/server'
import { ok, err } from '@/lib/api-response'
import { Logger } from '@/lib/logger'
import { logEvent } from '@/lib/contacts'
import { getWhatsAppAdapter, verifyWhatsAppCloudSignature } from '@/lib/whatsapp/adapter'
import { handleWhatsAppMessage } from '@/lib/whatsapp/conversation'
import { parseWhatsAppPayload } from '@/lib/whatsapp/parse-payload'
import { verifyWhatsAppWebhook } from '@/lib/webhooks'

const logger = new Logger('WhatsAppWebhook')
const PROVIDER = 'whatsapp_cloud'

/** Verificação do webhook Meta (hub.challenge). */
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode')
  const token = req.nextUrl.searchParams.get('hub.verify_token')
  const challenge = req.nextUrl.searchParams.get('hub.challenge')
  const expected = process.env.WHATSAPP_VERIFY_TOKEN?.trim()

  if (mode === 'subscribe' && expected && token === expected && challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    })
  }

  return err('Verificação do webhook WhatsApp falhou', 403)
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get('x-hub-signature-256')
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim()

  if (appSecret) {
    if (!verifyWhatsAppCloudSignature(rawBody, signature)) {
      return err('Assinatura do webhook inválida', 401)
    }
  } else {
    // Fallback para testes / proxy: secret por header (não é o fluxo Meta).
    const auth = verifyWhatsAppWebhook(req)
    if (!auth.ok) return err(auth.reason, 401)
  }

  let body: unknown = null
  try {
    body = rawBody ? JSON.parse(rawBody) : null
  } catch {
    return err('JSON inválido', 400)
  }

  // Meta envia statuses (delivered/read) sem messages — ack silencioso.
  const parsed = parseWhatsAppPayload(body)
  if (!parsed) {
    logger.debug('WhatsApp Cloud webhook sem mensagem de texto (status/outro)', {
      hasEntry: Boolean(body && typeof body === 'object' && 'entry' in (body as object)),
    })
    return ok({ ignored: true, provider: PROVIDER })
  }

  const { from, text } = parsed
  logger.debug('WhatsApp message received', { from, hasText: !!text })

  try {
    const { contactId, reply, intent, handoff } = await handleWhatsAppMessage(from, text)
    logger.debug('WhatsApp response generated', { from, intent, handoff, hasReply: !!reply })

    await getWhatsAppAdapter().sendMessage(from, reply)
    logger.debug('Message sent via WhatsApp Cloud API', { to: from })

    await logEvent({
      contactId,
      channel: 'whatsapp',
      direction: 'out',
      handledBy: handoff ? 'system' : 'ai',
      payload: { text: reply, intent, handoff, provider: PROVIDER },
    })

    return ok({ replied: true, intent, handoff, provider: PROVIDER })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'erro desconhecido'
    logger.error('WhatsApp webhook processing failed', { message })
    await logEvent({
      contactId: null,
      channel: 'whatsapp',
      direction: 'in',
      handledBy: 'system',
      payload: { text, from, provider: PROVIDER },
      error: message,
    }).catch(() => {})

    return ok({ replied: false, error: message, provider: PROVIDER })
  }
}
