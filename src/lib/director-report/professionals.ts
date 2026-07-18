import { VITRINI_DIRECTOR_PROFESSIONALS } from './professionals.vitrini'
import type { DirectorProfessional } from './types'

/** Roster de profissionais do Gabriel Vitrini (preencher conforme a unidade). */
export function listDirectorProfessionals(activeOnly = true): DirectorProfessional[] {
  return VITRINI_DIRECTOR_PROFESSIONALS.filter((p) => (activeOnly ? p.active : true))
}
