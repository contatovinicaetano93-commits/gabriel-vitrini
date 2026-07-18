import { describe, expect, it } from 'vitest'
import { existsSync } from 'fs'
import { join } from 'path'
import { assertSafeDbFileName, splitSqlStatements } from './sql'
import {
  listMigrationsForPanel,
  loadMigrationsManifest,
} from './registry'

describe('splitSqlStatements', () => {
  it('remove comentários e parte por ponto-e-vírgula', () => {
    const sql = `
-- cabeçalho
create table if not exists foo (id int);
-- outro
create index if not exists foo_idx on foo (id);
`
    expect(splitSqlStatements(sql)).toEqual([
      'create table if not exists foo (id int)',
      'create index if not exists foo_idx on foo (id)',
    ])
  })

  it('não corta -- dentro de string', () => {
    const sql = `insert into t (n) values ('a--b');`
    expect(splitSqlStatements(sql)).toEqual([`insert into t (n) values ('a--b')`])
  })
})

describe('assertSafeDbFileName', () => {
  it('aceita nome simples .sql', () => {
    expect(assertSafeDbFileName('delta-finance.sql')).toBe('delta-finance.sql')
  })

  it('rejeita path traversal', () => {
    expect(() => assertSafeDbFileName('../schema.sql')).toThrow(/inválido/)
    expect(() => assertSafeDbFileName('db/schema.sql')).toThrow(/inválido/)
    expect(() => assertSafeDbFileName('schema.txt')).toThrow(/inválido/)
  })
})

describe('migrations registry', () => {
  it('carrega manifest e ids únicos', () => {
    const { migrations } = loadMigrationsManifest()
    const ids = migrations.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(migrations[0]?.id).toBe('001_base_schema')
  })

  it('só registra painel vitrini', () => {
    const { migrations } = loadMigrationsManifest()
    for (const migration of migrations) {
      expect(migration.panels).toEqual(['vitrini'])
    }
  })

  it('Vitrini tem pipeline completo sem seed de equipe de outra unidade', () => {
    const list = listMigrationsForPanel('vitrini')
    const files = list.map((migration) => migration.file)

    expect(files).toContain('schema.sql')
    expect(files).toContain('delta-vitrini-staff-links.sql')
    expect(files).not.toContain('delta-telegram-staff-links.sql')
    expect(files).not.toContain('delta-parity-brasil.sql')
    for (const migration of list) {
      expect(existsSync(join(process.cwd(), 'db', migration.file))).toBe(true)
    }
  })
})
