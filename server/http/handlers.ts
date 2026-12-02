import { assertRole } from '../modules/auth/access'
import { AppError } from '../modules/shared/errors'
import type { Container } from '../container'
import { asObject, optionalString, requiredInt, requiredString } from './validate'

function assertId(id: number): number {
  if (!Number.isInteger(id)) throw new AppError('id must be an integer', 400)
  return id
}

export function healthHandler(): { ok: true; service: string } {
  return { ok: true, service: 'clinicflow' }
}

export function loginHandler(container: Container, body: unknown, saveSession: (token: string) => void) {
  const record = asObject(body)
  const result = container.auth.login(requiredString(record, 'email'), requiredString(record, 'password'))
  saveSession(result.token)
  return result
}

export function logoutHandler(container: Container, token: string) {
  container.auth.logout(token)
  return { ok: true }
}

export function meHandler(container: Container, token: string) {
  return { user: container.auth.authenticate(token) }
}

function actorOf(container: Container, token: string) {
  return container.auth.toActor(container.auth.authenticate(token))
}

export function doctorsHandler(container: Container, token: string) {
  actorOf(container, token)
  return { doctors: container.schedules.listDoctors() }
}

export function slotsHandler(container: Container, token: string, doctorId: number, date: string) {
  actorOf(container, token)
  assertId(doctorId)
  if (!date) throw new AppError('date is required', 400)
  return { doctorId, date, slots: container.schedules.availableSlots(doctorId, date) }
}

export function patientsHandler(container: Container, token: string) {
  const actor = actorOf(container, token)
  assertRole(actor, ['admin', 'receptionist'])
  return { patients: container.auth.listUsers('patient') }
}

export function appointmentsHandler(container: Container, token: string, date?: string) {
  const actor = actorOf(container, token)
  return { appointments: container.appointments.list(actor, { date: date || undefined }) }
}

export function bookHandler(container: Container, token: string, body: unknown) {
  const actor = actorOf(container, token)
  const record = asObject(body)
  const patientId = record.patientId === undefined || record.patientId === null || record.patientId === ''
    ? actor.id
    : requiredInt(record, 'patientId')
  const appointment = container.appointments.book({
    actor,
    patientId,
    doctorId: requiredInt(record, 'doctorId'),
    date: requiredString(record, 'date'),
    time: requiredString(record, 'time'),
    reason: optionalString(record, 'reason'),
  })
  return { appointment }
}

export function patchAppointmentHandler(container: Container, token: string, id: number, body: unknown) {
  const actor = actorOf(container, token)
  assertId(id)
  const record = asObject(body)
  const action = requiredString(record, 'action')
  if (action === 'cancel') return { appointment: container.appointments.cancel(id, actor) }
  if (action === 'confirm') return { appointment: container.appointments.confirm(id, actor) }
  if (action === 'complete') return { appointment: container.appointments.complete(id, actor) }
  if (action === 'reschedule') {
    return {
      appointment: container.appointments.reschedule(id, actor, requiredString(record, 'date'), requiredString(record, 'time')),
    }
  }
  throw new AppError('action must be cancel, confirm, complete, or reschedule', 400)
}

export function invoicesHandler(container: Container, token: string) {
  return { invoices: container.invoices.list(actorOf(container, token)) }
}

export function createInvoiceHandler(container: Container, token: string, body: unknown) {
  const actor = actorOf(container, token)
  const record = asObject(body)
  return container.invoices.createForAppointment(requiredInt(record, 'appointmentId'), actor)
}

export function invoiceHandler(container: Container, token: string, id: number) {
  return container.invoices.get(assertId(id), actorOf(container, token))
}

export function payInvoiceHandler(container: Container, token: string, id: number, body: unknown) {
  const actor = actorOf(container, token)
  const gatewayName = requiredString(asObject(body), 'gateway')
  return container.invoices.pay(assertId(id), actor, container.gateways.get(gatewayName), gatewayName)
}

export function notificationsHandler(container: Container, token: string) {
  return { notifications: container.notifications.list(actorOf(container, token)) }
}

export function readNotificationHandler(container: Container, token: string, id: number) {
  return { notification: container.notifications.markRead(assertId(id), actorOf(container, token)) }
}

export function dailyReportHandler(container: Container, token: string, date: string) {
  if (!date) throw new AppError('date is required', 400)
  return container.reports.daily(actorOf(container, token), date)
}

export function revenueReportHandler(container: Container, token: string, from: string, to: string) {
  if (!from || !to) throw new AppError('from and to are required', 400)
  return container.reports.revenue(actorOf(container, token), from, to)
}
