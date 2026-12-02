import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from './password'

describe('password hashing', () => {
  it('verifies the original password and rejects a wrong or broken hash', () => {
    const stored = hashPassword('Reception#123')
    expect(verifyPassword('Reception#123', stored)).toBe(true)
    expect(verifyPassword('Reception#124', stored)).toBe(false)
    expect(verifyPassword('Reception#123', 'plaintext')).toBe(false)
    expect(verifyPassword('Reception#123', 'scrypt$nope$salt$hash')).toBe(false)
    expect(stored.startsWith('scrypt$')).toBe(true)
  })
})
