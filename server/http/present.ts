import type { H3Event } from 'h3'
import { deleteCookie, getCookie, getRequestHeader, setCookie, setResponseStatus } from 'h3'
import { AppError } from '../modules/shared/errors'

export function readToken(event: H3Event): string {
  const header = getRequestHeader(event, 'authorization') ?? ''
  if (header.toLowerCase().startsWith('bearer ')) return header.slice(7).trim()
  return getCookie(event, 'cf_session') ?? ''
}

export function presentError(event: H3Event, error: unknown): { error: string } {
  if (error instanceof AppError) {
    setResponseStatus(event, error.status)
    return { error: error.message }
  }
  console.error(error)
  setResponseStatus(event, 500)
  return { error: 'Internal server error' }
}

export function api<T>(event: H3Event, fn: () => T): T | { error: string } {
  try {
    return fn()
  } catch (error) {
    return presentError(event, error)
  }
}

export function saveSession(event: H3Event, token: string): void {
  setCookie(event, 'cf_session', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 })
}

export function clearSession(event: H3Event): void {
  deleteCookie(event, 'cf_session', { path: '/' })
}
