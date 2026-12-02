import { describe, expect, it } from 'vitest'
import { DatabaseProvider } from './db/connection'
import { migrate } from './db/migrate'
import { seed } from './db/seed'
import { buildContainer } from './container'

describe('container wiring', () => {
  it('books, notifies, reports, and takes a bKash payment through the real modules', () => {
    const db = DatabaseProvider.openMemory()
    migrate(db.db)
    const today = new Date(2026, 11, 2)
    seed(db.db, today)
    const container = buildContainer(db.db, { now: () => today })
    const desk = container.auth.toActor(container.auth.login('reception@clinicflow.local', 'Reception#123').user)
    const sadia = container.auth.listUsers('patient').find((user) => user.email === 'loyalty@clinicflow.local')
    const doctors = container.schedules.listDoctors()
    const farhan = doctors.find((doctor) => doctor.specialty === 'Cardiology')
    if (!sadia || !farhan) throw new Error('seed missing')
    const appointment = container.appointments.book({
      actor: desk,
      patientId: sadia.id,
      doctorId: farhan.id,
      date: '2026-12-07',
      time: '09:30',
      reason: 'Skin check',
    })
    const notes = container.notifications.list(desk)
    expect(notes.some((note) => note.channel === 'email' && note.userId === sadia.id)).toBe(true)
    expect(notes.some((note) => note.channel === 'sms')).toBe(true)
    const daily = container.reports.daily(desk, appointment.createdAt.slice(0, 10))
    expect(daily.events.some((event) => event.eventName === 'appointment-created')).toBe(true)
    const created = container.invoices.createForAppointment(appointment.id, desk)
    expect(created.invoice.discountCode).toBe('loyalty')
    expect(created.invoice.total).toBe(1350)
    const paid = container.invoices.pay(created.invoice.id, desk, container.gateways.get('bkash'), 'bkash')
    expect(paid.invoice.status).toBe('paid')
    expect(paid.payments[0]?.externalRef.startsWith('BK')).toBe(true)
    container.appointments.cancel(appointment.id, desk)
    expect(container.reports.daily(desk, '2026-12-02').cancelled + container.reports.daily(desk, '2026-12-07').cancelled).toBeGreaterThan(0)
    const read = container.notifications.markRead(notes[0]?.id ?? 0, desk)
    expect(read.readAt).toBeTruthy()
    db.close()
  })
})
