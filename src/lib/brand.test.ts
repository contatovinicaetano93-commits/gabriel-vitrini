import { afterEach, describe, expect, it } from 'vitest'
import { getBrand, getDefaultSeedPreset, parseRomPanelId, parseSeedPreset } from '@/lib/brand'

const originalRomPanel = process.env.ROM_PANEL
const originalSeedPreset = process.env.ROM_SEED_PRESET

afterEach(() => {
  if (originalRomPanel === undefined) delete process.env.ROM_PANEL
  else process.env.ROM_PANEL = originalRomPanel

  if (originalSeedPreset === undefined) delete process.env.ROM_SEED_PRESET
  else process.env.ROM_SEED_PRESET = originalSeedPreset
})

describe('brand', () => {
  it('sempre retorna Gabriel Vitrini', () => {
    delete process.env.ROM_PANEL
    const brand = getBrand()
    expect(brand.panel).toBe('vitrini')
    expect(brand.displayName).toBe('GABRIEL VITRINI')
    expect(brand.productName).toBe('GABRIEL VITRINI')
  })

  it('ignora valores de painéis ROM antigos', () => {
    expect(parseRomPanelId('iguatemi')).toBe('vitrini')
    expect(parseRomPanelId('BRASIL')).toBe('vitrini')
    expect(parseRomPanelId('gabriel-vitrini')).toBe('vitrini')
    expect(parseSeedPreset('iguatemi')).toBeNull()
    expect(parseSeedPreset('brasil')).toBeNull()
    expect(parseSeedPreset('vitrini')).toBe('vitrini')
    expect(getBrand('vitrini').displayName).toBe('GABRIEL VITRINI')
  })

  it('seed padrão é sempre vitrini neste repo', () => {
    process.env.ROM_PANEL = 'brasil'
    delete process.env.ROM_SEED_PRESET
    expect(getDefaultSeedPreset()).toBe('vitrini')

    process.env.ROM_SEED_PRESET = 'iguatemi'
    expect(getDefaultSeedPreset()).toBe('vitrini')

    process.env.ROM_SEED_PRESET = 'vitrini'
    expect(getDefaultSeedPreset()).toBe('vitrini')
  })
})
