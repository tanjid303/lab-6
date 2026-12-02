import { describe, expect, it, vi } from 'vitest'
import { ReportService, summarize } from './report.service'
import { ReportSubscriber } from './subscriber'
import { AppointmentEventBus } from '../appointments/event-bus'
import type { Appointment } from '../appointments/types'

describe('ReportService', () => {
  it('counts a day and sums collected revenue', () => {
    const appointments = { list: vi.fn(() => [{ status: 'booked' }, { status: 'cancelled' }]) }
    const invoices = { listBetween: vi.fn(() => []) }
    const events = { listByDate: vi.fn(() => [{ id: 1 }]), insert: vi.fn() }
    const service = new ReportService({ appointments: appointments as never, invoices: invoices as never, events: events as never })
    const desk = { id: 3, role: 'receptionist' as const, doctorId: null }
    expect(service.daily(desk, '2026-12-07')).toMatchObject({ total: 2, active: 1, cancelled: 1 })
    expect(() => service.daily({ id: 5, role: 'patient', doctorId: null }, '2026-12-07')).toThrow('permission')
    expect(() => service.revenue(desk, 'bad', '2026-12-07')).toThrow('YYYY-MM-DD')
    expect(() => service.revenue(desk, '2026-12-08', '2026-12-07')).toThrow('before')
    const summary = summarize('2026-12-01', '2026-12-31', [
      { status: 'paid', discount: 300, total: 1200 } as never,
      { status: 'unpaid', discount: 100, total: 900 } as never,
    ])
    expect(summary).toMatchObject({ invoiceCount: 2, paidCount: 1, discounts: 400, collected: 1200 })
  })

  it('records created and cancelled appointments', () => {
    const events = { insert: vi.fn(), listByDate: vi.fn() }
    const bus = new AppointmentEventBus()
    new ReportSubscriber(events as never).attach(bus)
    const appointment = {
      id: 4,
      createdAt: '2026-12-02T08:00:00.000Z',
      updatedAt: '2026-12-02T09:00:00.000Z',
      startsAt: '2026-12-07T09:00',
    } as Appointment
    bus.publish('appointment-created', appointment)
    bus.publish('appointment-cancelled', appointment)
    expect(events.insert).toHaveBeenNthCalledWith(1, expect.objectContaining({ eventName: 'appointment-created', happenedAt: appointment.createdAt }))
    expect(events.insert).toHaveBeenNthCalledWith(2, expect.objectContaining({ eventName: 'appointment-cancelled', happenedAt: appointment.updatedAt }))
  })
})
