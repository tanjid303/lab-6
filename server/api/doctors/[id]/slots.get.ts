import { defineEventHandler, getQuery, getRouterParam } from 'h3'
import { getContainer } from '../../../container'
import { slotsHandler } from '../../../http/handlers'
import { api, readToken } from '../../../http/present'

export default defineEventHandler((event) => api(event, () => {
  const id = Number(getRouterParam(event, 'id'))
  const date = String(getQuery(event).date ?? '')
  return slotsHandler(getContainer(), readToken(event), id, date)
}))
