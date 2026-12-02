import { defineEventHandler } from 'h3'
import { getContainer } from '../container'
import { patientsHandler } from '../http/handlers'
import { api, readToken } from '../http/present'

export default defineEventHandler((event) => api(event, () => patientsHandler(getContainer(), readToken(event))))
