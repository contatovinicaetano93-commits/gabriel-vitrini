import { describe, expect, it } from 'vitest'
import { listDirectorProfessionals } from './professionals'

describe('listDirectorProfessionals — Gabriel Vitrini', () => {
  it('começa sem profissionais herdados de outra unidade', () => {
    expect(listDirectorProfessionals()).toEqual([])
    expect(listDirectorProfessionals(false)).toEqual([])
  })
})
