import { defineEventHandler, getRouterParam, readBody } from 'h3'
import { getContainer } from '../../../container'
import { payInvoiceHandler } from '../../../http/handlers'
import { presentError, readToken } from '../../../http/present'

export default defineEventHandler(async (event) => {
  try {
    return payInvoiceHandler(getContainer(), readToken(event), Number(getRouterParam(event, 'id')), await readBody(event))
  } catch (error) {
    return presentError(event, error)
  }
})
