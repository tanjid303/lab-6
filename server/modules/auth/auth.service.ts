import { randomBytes } from 'node:crypto'
import { AppError } from '../shared/errors'
import type { Clock, Role } from '../shared/types'
import { verifyPassword } from './password'
import { sessionExpiry } from './session'
import type { AuthUser } from './user'
import type { SessionRepository, UserRepository } from './user.repository'

export interface TokenGenerator {
  next(): string
}

export const randomTokens: TokenGenerator = {
  next: () => randomBytes(24).toString('hex'),
}

export interface AuthResult {
  token: string
  user: AuthUser
}

export class AuthService {
  constructor(
    private readonly deps: {
      users: UserRepository
      sessions: SessionRepository
      clock: Clock
      tokens: TokenGenerator
    },
  ) {}

  login(email: string, password: string): AuthResult {
    const user = this.deps.users.findByEmail(email.trim().toLowerCase())
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new AppError('Invalid email or password', 401)
    }
    const token = this.deps.tokens.next()
    this.deps.sessions.create(token, user.id, sessionExpiry(this.deps.clock.now()))
    const { passwordHash: _passwordHash, ...safe } = user
    return { token, user: safe }
  }

  authenticate(token: string): AuthUser {
    if (!token) throw new AppError('Not signed in', 401)
    const session = this.deps.sessions.find(token)
    if (!session) throw new AppError('Not signed in', 401)
    if (session.expiresAt <= this.deps.clock.now().toISOString()) {
      this.deps.sessions.delete(token)
      throw new AppError('Session expired', 401)
    }
    const user = this.deps.users.findById(session.userId)
    if (!user) throw new AppError('Not signed in', 401)
    return user
  }

  logout(token: string): void {
    if (token) this.deps.sessions.delete(token)
  }

  listUsers(role: Role): AuthUser[] {
    return this.deps.users.listByRole(role)
  }

  toActor(user: AuthUser) {
    return { id: user.id, role: user.role, doctorId: user.doctorId }
  }
}
