import { defineEventHandler, getRouterParam } from 'h3'
import { getContainer } from '../../../container'
import { readNotificationHandler } from '../../../http/handlers'
import { api, readToken } from '../../../http/present'

export default defineEventHandler((event) => api(event, () => (
  readNotificationHandler(getContainer(), readToken(event), Number(getRouterParam(event, 'id')))
)))
