import { defineEventHandler } from 'h3'
import { getContainer } from '../../container'
import { logoutHandler } from '../../http/handlers'
import { api, clearSession, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => {
  const result = logoutHandler(getContainer(), readToken(event))
  clearSession(event)
  return result
}))
