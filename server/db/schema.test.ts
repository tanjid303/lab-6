import { describe, expect, it } from 'vitest'
import { DatabaseProvider } from './connection'
import { migrate } from './migrate'
import { seed } from './seed'
import { buildContainer } from '../container'

describe('schema and seed', () => {
  it('migrates twice and seeds demo logins once', () => {
    const db = DatabaseProvider.openMemory()
    migrate(db.db)
    migrate(db.db)
    const today = new Date(2026, 11, 2)
    seed(db.db, today)
    seed(db.db, today)
    const users = db.db.prepare('SELECT COUNT(*) AS n FROM users').get() as { n: number }
    expect(users.n).toBe(7)
    const migrations = db.db.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get() as { n: number }
    expect(migrations.n).toBe(1)
    const container = buildContainer(db.db, { now: () => today })
    const login = container.auth.login('patient@clinicflow.local', 'Patient#123')
    expect(login.user.role).toBe('patient')
    expect(login.user.name).toBe('Rahim Uddin')
    const invoice = db.db.prepare('SELECT discount_code, discount, total FROM invoices').get() as {
      discount_code: string
      discount: number
      total: number
    }
    expect(invoice).toEqual({ discount_code: 'senior', discount: 300, total: 1200 })
    db.close()
  })
})
