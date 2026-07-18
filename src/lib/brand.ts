/** Painel único deste repositório — Gabriel Vitrini (sem multi-unidade ROM). */
export type RomPanelId = 'vitrini'
export type RomSeedPreset = RomPanelId

export interface RomBrand {
  panel: RomPanelId
  displayName: string
  productName: string
  shortMonogram: string
  locationSubtitle: string
  tagline: string
  hojeTitle: string
  dashboardTitle: string
  loginSubtitle: string
  receptionLabel: string
  aiPersonaName: string
}

const VITRINI_BRAND: RomBrand = {
  panel: 'vitrini',
  displayName: 'GABRIEL VITRINI',
  productName: 'GABRIEL VITRINI',
  shortMonogram: 'GV',
  locationSubtitle: 'CIDADE A DEFINIR',
  tagline: 'Atendimento, contatos e gestão do salão',
  hojeTitle: 'Hoje no GABRIEL VITRINI',
  dashboardTitle: 'Atendimento do GABRIEL VITRINI',
  loginSubtitle: 'Operação, relacionamento e gestão em um só lugar.',
  receptionLabel: 'GABRIEL VITRINI · Recepção',
  aiPersonaName: 'Assistente Vitrini',
}

/** Aceita só vitrini; qualquer outro valor cai no único painel deste repo. */
export function parseRomPanelId(_value?: string | null): RomPanelId {
  return 'vitrini'
}

/** Painel ativo — sempre vitrini neste projeto. */
export function getRomPanelId(): RomPanelId {
  return 'vitrini'
}

export function getBrand(_panel?: RomPanelId): RomBrand {
  return VITRINI_BRAND
}

export function getDefaultSeedPreset(): RomSeedPreset {
  return parseSeedPreset(process.env.ROM_SEED_PRESET) ?? 'vitrini'
}

/** ID da unidade no Avec (quando configurado) — escopa o sync pra não misturar unidades. */
export function getAvecUnitId(): string | null {
  return process.env.AVEC_UNIT_ID?.trim() || null
}

/** Valor do param `site` nos relatórios Avec (vazio se não configurado). */
export function avecSiteParam(): string {
  return getAvecUnitId() ?? ''
}

export function parseSeedPreset(value: string | undefined | null): RomSeedPreset | null {
  if (!value) return null
  const v = value.toLowerCase()
  if (v === 'vitrini' || v === 'gabriel-vitrini') return 'vitrini'
  return null
}
