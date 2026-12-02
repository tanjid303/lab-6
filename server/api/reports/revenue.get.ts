import { defineEventHandler, getQuery } from 'h3'
import { getContainer } from '../../container'
import { revenueReportHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => {
  const query = getQuery(event)
  return revenueReportHandler(getContainer(), readToken(event), String(query.from ?? ''), String(query.to ?? ''))
}))
