import { defineEventHandler, readBody } from 'h3'
import { getContainer } from '../../container'
import { bookHandler } from '../../http/handlers'
import { presentError, readToken } from '../../http/present'

export default defineEventHandler(async (event) => {
  try {
    return bookHandler(getContainer(), readToken(event), await readBody(event))
  } catch (error) {
    return presentError(event, error)
  }
})
