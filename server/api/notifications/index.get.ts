import { defineEventHandler } from 'h3'
import { getContainer } from '../../container'
import { notificationsHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => notificationsHandler(getContainer(), readToken(event))))
