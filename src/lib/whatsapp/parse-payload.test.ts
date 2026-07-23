import { describe, expect, it } from 'vitest'
import { parseWhatsAppPayload } from './parse-payload'

describe('parseWhatsAppPayload (Cloud API)', () => {
  it('parses Meta Cloud API text message', () => {
    const parsed = parseWhatsAppPayload({
      object: 'whatsapp_business_account',
      entry: [
        {
          id: 'WABA',
          changes: [
            {
              field: 'messages',
              value: {
                messaging_product: 'whatsapp',
                messages: [
                  {
                    from: '5511999999999',
                    id: 'wamid.xxx',
                    timestamp: '123',
                    type: 'text',
                    text: { body: 'Quero remarcar' },
                  },
                ],
              },
            },
          ],
        },
      ],
    })
    expect(parsed).toEqual({
      from: expect.stringMatching(/5511999999999/),
      text: 'Quero remarcar',
    })
  })

  it('parses interactive button reply', () => {
    const parsed = parseWhatsAppPayload({
      entry: [
        {
          changes: [
            {
              value: {
                messages: [
                  {
                    from: '5511888888888',
                    type: 'interactive',
                    interactive: {
                      type: 'button_reply',
                      button_reply: { id: 'yes', title: 'Sim' },
                    },
                  },
                ],
              },
            },
          ],
        },
      ],
    })
    expect(parsed?.text).toBe('Sim')
    expect(parsed?.from).toMatch(/5511888888888/)
  })

  it('ignores status-only webhooks', () => {
    expect(
      parseWhatsAppPayload({
        entry: [
          {
            changes: [
              {
                value: {
                  statuses: [{ id: 'wamid', status: 'delivered' }],
                },
              },
            ],
          },
        ],
      }),
    ).toBeNull()
  })

  it('still parses legacy Evolution-shaped payloads', () => {
    const parsed = parseWhatsAppPayload({
      data: {
        key: { id: 'evt-1', remoteJid: '5511666666666@s.whatsapp.net' },
        pushName: 'Carla',
        message: { conversation: 'Olá' },
      },
    })
    expect(parsed).toEqual({
      from: expect.stringMatching(/5511666666666/),
      text: 'Olá',
    })
  })

  it('parses simple { from, text }', () => {
    expect(parseWhatsAppPayload({ from: '5511777777777', text: 'Oi' })).toEqual({
      from: expect.stringMatching(/5511777777777/),
      text: 'Oi',
    })
  })
})
