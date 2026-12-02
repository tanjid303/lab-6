import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import Ajv from 'ajv'
import { parse } from 'yaml'
import { DatabaseProvider } from '../../server/db/connection'
import { migrate } from '../../server/db/migrate'
import { seed } from '../../server/db/seed'
import { buildContainer } from '../../server/container'
import {
  appointmentsHandler,
  bookHandler,
  createInvoiceHandler,
  dailyReportHandler,
  doctorsHandler,
  invoiceHandler,
  invoicesHandler,
  loginHandler,
  meHandler,
  notificationsHandler,
  patientsHandler,
  revenueReportHandler,
  slotsHandler,
} from '../../server/http/handlers'
import { apiManifest } from '../../server/http/routes'
import type { Container } from '../../server/container'

const spec = parse(readFileSync('openapi.yaml', 'utf8')) as {
  paths: Record<string, Record<string, unknown>>
  components: { schemas: Record<string, object> }
}
const ajv = new Ajv({ allErrors: true, strict: false })
ajv.addSchema(spec, 'openapi')

function expectSchema(name: string, data: unknown) {
  const validate = ajv.compile({ $ref: `openapi#/components/schemas/${name}` })
  const ok = validate(data)
  expect(validate.errors ?? [], JSON.stringify(data)).toEqual([])
  expect(ok).toBe(true)
}

describe('OpenAPI contract', () => {
  it('lists the same routes as the server manifest', () => {
    const methods = new Set(['get', 'post', 'patch', 'put', 'delete'])
    const documented = Object.entries(spec.paths).flatMap(([path, operations]) =>
      Object.keys(operations)
        .filter((method) => methods.has(method))
        .map((method) => `${method} ${path}`),
    )
    const actual = apiManifest.map((route) => `${route.method} ${route.path}`)
    expect(documented.sort()).toEqual([...actual].sort())
  })

  it('matches live handler responses to the component schemas', () => {
    const db = DatabaseProvider.openMemory()
    migrate(db.db)
    const today = new Date(2026, 11, 2)
    seed(db.db, today)
    const container: Container = buildContainer(db.db, { now: () => today })
    let token = ''
    const login = loginHandler(container, { email: 'reception@clinicflow.local', password: 'Reception#123' }, (value) => {
      token = value
    })
    expectSchema('LoginResponse', login)
    expectSchema('MeResponse', meHandler(container, token))
    expectSchema('DoctorsResponse', doctorsHandler(container, token))
    const doctorId = container.schedules.listDoctors()[0]?.id ?? 0
    expectSchema('SlotsResponse', slotsHandler(container, token, doctorId, '2026-12-07'))
    expectSchema('PatientsResponse', patientsHandler(container, token))
    expectSchema('AppointmentsResponse', appointmentsHandler(container, token))
    const patientId = container.auth.listUsers('patient').find((user) => user.email === 'patient@clinicflow.local')?.id ?? 0
    const booked = bookHandler(container, token, {
      doctorId,
      patientId,
      date: '2026-12-07',
      time: '10:00',
      reason: 'Follow up',
    })
    expectSchema('AppointmentResponse', booked)
    const created = createInvoiceHandler(container, token, { appointmentId: booked.appointment.id })
    expectSchema('InvoiceResponse', created)
    expectSchema('InvoiceResponse', invoiceHandler(container, token, created.invoice.id))
    expectSchema('InvoicesResponse', invoicesHandler(container, token))
    expectSchema('NotificationsResponse', notificationsHandler(container, token))
    expectSchema('DailyReport', dailyReportHandler(container, token, '2026-12-07'))
    expectSchema('RevenueReport', revenueReportHandler(container, token, '2026-12-01', '2026-12-31'))
    db.close()
  })
})
