import { defineEventHandler, getRouterParam, readBody } from 'h3'
import { getContainer } from '../../container'
import { patchAppointmentHandler } from '../../http/handlers'
import { presentError, readToken } from '../../http/present'

export default defineEventHandler(async (event) => {
  try {
    return patchAppointmentHandler(getContainer(), readToken(event), Number(getRouterParam(event, 'id')), await readBody(event))
  } catch (error) {
    return presentError(event, error)
  }
})
