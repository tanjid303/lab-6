import { defineEventHandler } from 'h3'
import { getContainer } from '../../container'
import { invoicesHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => invoicesHandler(getContainer(), readToken(event))))
