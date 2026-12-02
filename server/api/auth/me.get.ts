import { defineEventHandler } from 'h3'
import { getContainer } from '../../container'
import { meHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => meHandler(getContainer(), readToken(event))))
