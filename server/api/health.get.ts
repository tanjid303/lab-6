import { defineEventHandler } from 'h3'
import { DatabaseProvider } from '../db/connection'
import { healthHandler } from '../http/handlers'
import { api } from '../http/present'

export default defineEventHandler((event) => api(event, () => {
  DatabaseProvider.getInstance().db.prepare('SELECT 1 AS ok').get()
  return healthHandler()
}))
