import { defineEventHandler, getQuery } from 'h3'
import { getContainer } from '../../container'
import { appointmentsHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => {
  const date = getQuery(event).date
  return appointmentsHandler(getContainer(), readToken(event), typeof date === 'string' ? date : undefined)
}))
