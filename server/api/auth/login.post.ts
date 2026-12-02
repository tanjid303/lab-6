import { defineEventHandler, readBody } from 'h3'
import { getContainer } from '../../container'
import { loginHandler } from '../../http/handlers'
import { presentError, saveSession } from '../../http/present'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    return loginHandler(getContainer(), body, (token) => saveSession(event, token))
  } catch (error) {
    return presentError(event, error)
  }
})
