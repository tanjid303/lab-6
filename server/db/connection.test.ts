import { afterEach, describe, expect, it } from 'vitest'
import { DatabaseProvider } from './connection'
import { migrate } from './migrate'

describe('DatabaseProvider singleton', () => {
  afterEach(() => DatabaseProvider.resetForTests())

  it('reuses the first connection even if a later path is requested', () => {
    const first = DatabaseProvider.getInstance(':memory:')
    const second = DatabaseProvider.getInstance('data/ignored.sqlite')
    expect(second).toBe(first)
    first.db.exec('CREATE TABLE marker (id INTEGER)')
    expect(second.db.prepare('SELECT COUNT(*) AS n FROM marker').get()).toEqual({ n: 0 })
  })

  it('opens a fresh connection after reset and does not share open()', () => {
    const first = DatabaseProvider.getInstance(':memory:')
    DatabaseProvider.resetForTests()
    const second = DatabaseProvider.getInstance(':memory:')
    expect(second).not.toBe(first)
    const left = DatabaseProvider.openMemory()
    const right = DatabaseProvider.openMemory()
    expect(left).not.toBe(right)
    migrate(left.db)
    expect(left.db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()).toBeTruthy()
    left.close()
    right.close()
  })
})
