import { defineEventHandler, getRouterParam } from 'h3'
import { getContainer } from '../../container'
import { invoiceHandler } from '../../http/handlers'
import { api, readToken } from '../../http/present'

export default defineEventHandler((event) => api(event, () => invoiceHandler(getContainer(), readToken(event), Number(getRouterParam(event, 'id')))))
