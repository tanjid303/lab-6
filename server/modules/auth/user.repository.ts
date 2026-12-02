import type Database from 'better-sqlite3'
import type { Role } from '../shared/types'
import type { AuthUser, UserWithSecret } from './user'

interface UserRow {
  id: number
  name: string
  email: string
  phone: string
  password_hash: string
  role: Role
  date_of_birth: string | null
  loyalty_points: number
  insurance_provider: string | null
  doctor_id: number | null
}

function mapUser(row: UserRow): UserWithSecret {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    dateOfBirth: row.date_of_birth,
    loyaltyPoints: row.loyalty_points,
    insuranceProvider: row.insurance_provider,
    doctorId: row.doctor_id,
    passwordHash: row.password_hash,
  }
}

const userSelect = `
  SELECT u.id, u.name, u.email, u.phone, u.password_hash, u.role,
         u.date_of_birth, u.loyalty_points, u.insurance_provider, d.id AS doctor_id
  FROM users u
  LEFT JOIN doctors d ON d.user_id = u.id
`

export class UserRepository {
  constructor(private readonly db: Database.Database) {}

  findByEmail(email: string): UserWithSecret | null {
    const row = this.db.prepare(`${userSelect} WHERE u.email = ?`).get(email) as UserRow | undefined
    return row ? mapUser(row) : null
  }

  findById(id: number): AuthUser | null {
    const row = this.db.prepare(`${userSelect} WHERE u.id = ?`).get(id) as UserRow | undefined
    if (!row) return null
    const user = mapUser(row)
    const { passwordHash: _passwordHash, ...safe } = user
    return safe
  }

  listByRole(role: Role): AuthUser[] {
    const rows = this.db.prepare(`${userSelect} WHERE u.role = ? ORDER BY u.name`).all(role) as UserRow[]
    return rows.map((row) => {
      const user = mapUser(row)
      const { passwordHash: _passwordHash, ...safe } = user
      return safe
    })
  }
}

export class SessionRepository {
  constructor(private readonly db: Database.Database) {}

  create(token: string, userId: number, expiresAt: string): void {
    this.db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt)
  }

  find(token: string): { token: string; userId: number; expiresAt: string } | null {
    const row = this.db.prepare('SELECT token, user_id, expires_at FROM sessions WHERE token = ?').get(token) as
      | { token: string; user_id: number; expires_at: string }
      | undefined
    if (!row) return null
    return { token: row.token, userId: row.user_id, expiresAt: row.expires_at }
  }

  delete(token: string): void {
    this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
  }
}
