import { defineEventHandler, getQuery } from 'h3'
import { getContainer } from '../../container'
import { dailyReportHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => (
  dailyReportHandler(getContainer(), readToken(event), String(getQuery(event).date ?? ''))
)))
