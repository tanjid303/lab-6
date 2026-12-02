import { mkdirSync } from 'node:fs'
import { dirname, isAbsolute, resolve } from 'node:path'
import Database from 'better-sqlite3'

interface ClinicGlobal {
  __clinicflowDb?: DatabaseProvider
}

function globals(): ClinicGlobal {
  return globalThis as ClinicGlobal
}

export function defaultDatabaseFile(): string {
  const configured = process.env.DATABASE_PATH
  if (configured === ':memory:') return ':memory:'
  const relative = configured && configured.length > 0 ? configured : resolve('data', 'clinicflow.sqlite')
  const full = !configured || configured.length === 0 || !isAbsolute(configured) ? resolve(process.cwd(), relative) : configured
  if (full === ':memory:') return full
  mkdirSync(dirname(full), { recursive: true })
  return full
}

export class DatabaseProvider {
  readonly db: Database.Database

  private constructor(filename: string) {
    this.db = new Database(filename)
    this.db.pragma('foreign_keys = ON')
    this.db.pragma('busy_timeout = 5000')
    if (filename !== ':memory:') this.db.pragma('journal_mode = WAL')
  }

  static open(filename: string): DatabaseProvider {
    return new DatabaseProvider(filename)
  }

  static openMemory(): DatabaseProvider {
    return DatabaseProvider.open(':memory:')
  }

  static getInstance(filename = defaultDatabaseFile()): DatabaseProvider {
    const bag = globals()
    if (!bag.__clinicflowDb) bag.__clinicflowDb = new DatabaseProvider(filename)
    return bag.__clinicflowDb
  }

  static resetForTests(): void {
    const bag = globals()
    bag.__clinicflowDb?.close()
    bag.__clinicflowDb = undefined
  }

  close(): void {
    this.db.close()
  }
}
