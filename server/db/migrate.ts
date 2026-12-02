import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type Database from 'better-sqlite3'

export function schemaPath(): string {
  const fromCwd = resolve(process.cwd(), 'server', 'db', 'schema.sql')
  if (existsSync(fromCwd)) return fromCwd
  throw new Error('schema.sql was not found. Start ClinicFlow from the repository root.')
}

export function migrate(db: Database.Database): void {
  db.exec(readFileSync(schemaPath(), 'utf8'))
  db.prepare('INSERT OR IGNORE INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    '001_init',
    new Date().toISOString(),
  )
}
