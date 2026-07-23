import { createHmac, timingSafeEqual } from 'crypto'
import { retryWithBackoff } from '@/lib/retry'
import { normalizePhone } from '@/lib/avec/normalize'

/**
 * Interface de mensageria WhatsApp.
 * Provedor atual: WhatsApp Cloud API (Meta).
 */
export interface WhatsAppAdapter {
  sendMessage(to: string, text: string): Promise<void>
  /** Envio proativo (aftercare/lembretes). Preferir template se configurado. */
  sendProactiveMessage?(
    to: string,
    text: string,
    kind: 'aftercare' | 'reminder' | 'alert',
  ): Promise<void>
}

type GraphApiError = Error & { status?: number; body?: string }

/** Cloud API espera dígitos internacionais sem "+" (ex.: 5511999999999). */
export function cloudApiPhone(to: string): string {
  const normalized = normalizePhone(to)
  const digits = (normalized ?? to).replace(/\D/g, '')
  return digits
}

function graphVersion(): string {
  return (process.env.WHATSAPP_GRAPH_VERSION?.trim() || 'v21.0').replace(/^\//, '')
}

export class WhatsAppCloudAdapter implements WhatsAppAdapter {
  private token: string
  private phoneNumberId: string
  private baseUrl: string

  constructor() {
    const token =
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() || process.env.WHATSAPP_TOKEN?.trim()
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
    if (!token) {
      throw new Error('WHATSAPP_ACCESS_TOKEN não configurado')
    }
    if (!phoneNumberId) {
      throw new Error('WHATSAPP_PHONE_NUMBER_ID não configurado')
    }
    this.token = token
    this.phoneNumberId = phoneNumberId
    this.baseUrl = (
      process.env.WHATSAPP_GRAPH_BASE_URL?.trim() || 'https://graph.facebook.com'
    ).replace(/\/$/, '')
  }

  private async api(path: string, body: unknown): Promise<unknown> {
    const url = `${this.baseUrl}/${graphVersion()}${path}`
    return retryWithBackoff(
      async () => {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.token}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(20_000),
        })
        const text = await res.text()
        let json: unknown = null
        try {
          json = text ? JSON.parse(text) : null
        } catch {
          json = { raw: text }
        }
        if (!res.ok) {
          const err: GraphApiError = new Error(
            `WhatsApp Cloud API ${path} → ${res.status}: ${text.slice(0, 400)}`,
          )
          err.status = res.status
          err.body = text
          throw err
        }
        return json
      },
      {
        maxAttempts: 3,
        initialDelayMs: 800,
        shouldRetry: (e) => {
          const status = (e as GraphApiError).status
          return status === undefined || status >= 500 || status === 429
        },
      },
    )
  }

  async sendMessage(to: string, text: string): Promise<void> {
    const phone = cloudApiPhone(to)
    if (!phone) throw new Error('Telefone inválido para WhatsApp Cloud API')
    await this.api(`/${this.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: phone,
      type: 'text',
      text: { preview_url: false, body: text },
    })
  }

  private templateConfig(kind: 'aftercare' | 'reminder' | 'alert'): {
    name: string
    language: string
  } | null {
    const nameEnv =
      kind === 'aftercare'
        ? process.env.WHATSAPP_AFTERCARE_TEMPLATE
        : kind === 'reminder'
          ? process.env.WHATSAPP_REMINDER_TEMPLATE
          : process.env.WHATSAPP_ALERT_TEMPLATE
    const name = nameEnv?.trim()
    if (!name) return null
    const language =
      (kind === 'aftercare'
        ? process.env.WHATSAPP_AFTERCARE_TEMPLATE_LANG
        : kind === 'reminder'
          ? process.env.WHATSAPP_REMINDER_TEMPLATE_LANG
          : process.env.WHATSAPP_ALERT_TEMPLATE_LANG
      )?.trim() ||
      process.env.WHATSAPP_TEMPLATE_LANG?.trim() ||
      'pt_BR'
    return { name, language }
  }

  /**
   * Aftercare/lembretes: se houver template no env, dispara template Meta
   * com o texto completo em {{1}} (ou parâmetros separados por \\n---\\n).
   * Sem template, tenta texto livre (só funciona na janela de 24h).
   */
  async sendProactiveMessage(
    to: string,
    text: string,
    kind: 'aftercare' | 'reminder' | 'alert',
  ): Promise<void> {
    const tpl = this.templateConfig(kind)
    if (!tpl) {
      await this.sendMessage(to, text)
      return
    }

    const phone = cloudApiPhone(to)
    if (!phone) throw new Error('Telefone inválido para WhatsApp Cloud API')

    const parts = text
      .split(/\n---\n/)
      .map((p) => p.trim())
      .filter(Boolean)
    const params = (parts.length > 1 ? parts : [text]).map((p) => ({
      type: 'text' as const,
      text: p.slice(0, 1024),
    }))

    await this.api(`/${this.phoneNumberId}/messages`, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: phone,
      type: 'template',
      template: {
        name: tpl.name,
        language: { code: tpl.language },
        components: [
          {
            type: 'body',
            parameters: params,
          },
        ],
      },
    })
  }
}

export function isWhatsAppConfigured(): boolean {
  const token =
    process.env.WHATSAPP_ACCESS_TOKEN?.trim() || process.env.WHATSAPP_TOKEN?.trim()
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim()
  return Boolean(token && phoneNumberId)
}

export function getWhatsAppAdapter(): WhatsAppAdapter {
  return new WhatsAppCloudAdapter()
}

/** Valida X-Hub-Signature-256 do webhook Meta (corpo raw). */
export function verifyWhatsAppCloudSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const appSecret = process.env.WHATSAPP_APP_SECRET?.trim()
  if (!appSecret) return false
  if (!signatureHeader?.startsWith('sha256=')) return false
  const expected = createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex')
  const got = signatureHeader.slice('sha256='.length)
  try {
    const a = Buffer.from(expected, 'hex')
    const b = Buffer.from(got, 'hex')
    if (a.length !== b.length) return false
    return timingSafeEqual(a, b)
  } catch {
    return false
  }
}
