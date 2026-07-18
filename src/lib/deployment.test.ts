import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { defaultProductionHost, validateDeploymentEnv } from '@/lib/deployment'

describe('validateDeploymentEnv', () => {
  const env = process.env

  beforeEach(() => {
    process.env = { ...env }
  })

  afterEach(() => {
    process.env = env
  })

  it('alerta quando ROM_PANEL e NEXT_PUBLIC_ROM_PANEL divergem no raw env', () => {
    process.env.ROM_PANEL = 'vitrini'
    process.env.NEXT_PUBLIC_ROM_PANEL = 'outro'
    process.env.DATABASE_URL = 'postgres://x'
    process.env.AVEC_API_TOKEN = 'token'

    const result = validateDeploymentEnv()
    expect(result.ok).toBe(false)
    expect(result.warnings.some((w) => w.includes('NEXT_PUBLIC_ROM_PANEL'))).toBe(true)
  })

  it('ok quando painel vitrini e integrações estão alinhados', () => {
    process.env.ROM_PANEL = 'vitrini'
    process.env.NEXT_PUBLIC_ROM_PANEL = 'vitrini'
    process.env.DATABASE_URL = 'postgres://x'
    process.env.AVEC_API_TOKEN = 'token'

    const result = validateDeploymentEnv()
    expect(result.ok).toBe(true)
  })

  it('host padrão é gabriel-vitrini.vercel.app', () => {
    expect(defaultProductionHost()).toBe('gabriel-vitrini.vercel.app')
  })
})
