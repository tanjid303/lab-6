import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppError } from '../shared/errors'
import { hashPassword } from './password'
import { AuthService } from './auth.service'

vi.mock('better-sqlite3', () => ({
  default: vi.fn(() => {
    throw new Error('database isolated')
  }),
}))

const secret = hashPassword('Secret#123')
const user = {
  id: 4,
  name: 'Rahim Uddin',
  email: 'patient@clinicflow.local',
  phone: '017',
  role: 'patient' as const,
  dateOfBirth: '1950-01-15',
  loyaltyPoints: 0,
  insuranceProvider: null,
  doctorId: null,
  passwordHash: secret,
}

describe('AuthService', () => {
  const users = { findByEmail: vi.fn(), findById: vi.fn(), listByRole: vi.fn() }
  const sessions = { create: vi.fn(), find: vi.fn(), delete: vi.fn() }
  const clock = { now: vi.fn(() => new Date('2026-12-02T00:00:00.000Z')) }
  const tokens = { next: vi.fn(() => 'token-1') }
  const auth = new AuthService({
    users: users as never,
    sessions: sessions as never,
    clock,
    tokens,
  })

  beforeEach(() => vi.clearAllMocks())

  it('creates a session for a valid login and hides the password hash', () => {
    users.findByEmail.mockReturnValue(user)
    const result = auth.login(' Patient@ClinicFlow.local ', 'Secret#123')
    expect(result.token).toBe('token-1')
    expect(result.user).not.toHaveProperty('passwordHash')
    expect(sessions.create).toHaveBeenCalledWith('token-1', 4, '2026-12-03T00:00:00.000Z')
  })

  it('uses the same error for an unknown email and a bad password', () => {
    users.findByEmail.mockReturnValue(null)
    expect(() => auth.login('missing@clinicflow.local', 'Secret#123')).toThrow(AppError)
    users.findByEmail.mockReturnValue(user)
    expect(() => auth.login('patient@clinicflow.local', 'nope')).toThrow('Invalid email or password')
    expect(sessions.create).not.toHaveBeenCalled()
  })

  it('rejects a missing, unknown, or expired session and drops the expired token', () => {
    expect(() => auth.authenticate('')).toThrow('Not signed in')
    sessions.find.mockReturnValue(null)
    expect(() => auth.authenticate('gone')).toThrow('Not signed in')
    sessions.find.mockReturnValue({ token: 'old', userId: 4, expiresAt: '2026-12-01T00:00:00.000Z' })
    expect(() => auth.authenticate('old')).toThrow('Session expired')
    expect(sessions.delete).toHaveBeenCalledWith('old')
  })

  it('returns the user for a live session and logs out', () => {
    sessions.find.mockReturnValue({ token: 'token-1', userId: 4, expiresAt: '2026-12-03T00:00:00.000Z' })
    const { passwordHash: _passwordHash, ...safe } = user
    users.findById.mockReturnValue(safe)
    expect(auth.authenticate('token-1').name).toBe('Rahim Uddin')
    users.findById.mockReturnValue(null)
    expect(() => auth.authenticate('token-1')).toThrow('Not signed in')
    auth.logout('token-1')
    auth.logout('')
    expect(sessions.delete).toHaveBeenCalledWith('token-1')
    users.listByRole.mockReturnValue([safe])
    expect(auth.listUsers('patient')).toEqual([safe])
    expect(auth.toActor(safe)).toEqual({ id: 4, role: 'patient', doctorId: null })
  })
})
