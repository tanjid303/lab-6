import { defineEventHandler } from 'h3'
import { getContainer } from '../../container'
import { doctorsHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => doctorsHandler(getContainer(), readToken(event))))
