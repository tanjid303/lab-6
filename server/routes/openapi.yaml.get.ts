import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineEventHandler, setResponseHeader } from 'h3'

function specPath(): string {
  const candidates = [resolve(process.cwd(), 'openapi.yaml'), resolve(process.cwd(), 'public', 'openapi.yaml')]
  const found = candidates.find((candidate) => existsSync(candidate))
  if (!found) throw new Error('openapi.yaml was not found. Start ClinicFlow from the repository root.')
  return found
}

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'application/yaml; charset=utf-8')
  return readFileSync(specPath(), 'utf8')
})
