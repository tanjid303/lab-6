import { AppError } from '../modules/shared/errors'

export function asObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new AppError('Expected a JSON object', 400)
  return body as Record<string, unknown>
}

export function requiredString(body: Record<string, unknown>, key: string): string {
  const value = body[key]
  if (typeof value !== 'string' || value.trim() === '') throw new AppError(`${key} is required`, 400)
  return value.trim()
}

export function optionalString(body: Record<string, unknown>, key: string): string {
  const value = body[key]
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string') throw new AppError(`${key} must be a string`, 400)
  return value.trim()
}

export function requiredInt(body: Record<string, unknown>, key: string): number {
  const value = body[key]
  const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : Number.NaN
  if (!Number.isInteger(number)) throw new AppError(`${key} must be an integer`, 400)
  return number
}

export function optionalInt(body: Record<string, unknown>, key: string): number | undefined {
  if (body[key] === undefined || body[key] === null || body[key] === '') return undefined
  return requiredInt(body, key)
}
