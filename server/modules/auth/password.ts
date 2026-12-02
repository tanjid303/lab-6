import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const SCRYPT_N = 8192

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 32, { N: SCRYPT_N, r: 8, p: 1 }).toString('hex')
  return `scrypt$${SCRYPT_N}$${salt}$${hash}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$')
  if (parts.length !== 4 || parts[0] !== 'scrypt') return false
  const cost = Number(parts[1])
  const salt = parts[2] ?? ''
  const expected = Buffer.from(parts[3] ?? '', 'hex')
  if (!Number.isInteger(cost) || cost <= 0 || salt.length === 0 || expected.length === 0) return false
  const actual = scryptSync(password, salt, expected.length, { N: cost, r: 8, p: 1 })
  if (actual.length !== expected.length) return false
  return timingSafeEqual(actual, expected)
}
