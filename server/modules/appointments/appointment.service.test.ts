import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppointmentService } from './appointment.service'
import type { Appointment } from './types'

const clock = { now: vi.fn(() => new Date('2026-12-02T08:00:00.000Z')) }
const booked: Appointment = {
  id: 4,
  patientId: 5,
  patientName: 'Rahim Uddin',
  doctorId: 1,
  doctorName: 'Dr. Farhan Ahmed',
  startsAt: '2026-12-07T09:00',
  status: 'booked',
  reason: 'Check',
  createdAt: '2026-12-02T08:00:00.000Z',
  updatedAt: '2026-12-02T08:00:00.000Z',
  invoiceId: null,
}

describe('AppointmentService', () => {
  const appointments = {
    insert: vi.fn(),
    update: vi.fn(),
    findById: vi.fn(),
    list: vi.fn(),
    isSlotTaken: vi.fn(),
    takenStarts: vi.fn(),
  }
  const schedules = { availableSlots: vi.fn(), listDoctors: vi.fn() }
  const bus = { publish: vi.fn(), subscribe: vi.fn(), errors: [] }
  const service = new AppointmentService({
    appointments: appointments as never,
    schedules: schedules as never,
    bus: bus as never,
    clock,
  })
  const patient = { id: 5, role: 'patient' as const, doctorId: null }
  const desk = { id: 3, role: 'receptionist' as const, doctorId: null }
  const doctor = { id: 2, role: 'doctor' as const, doctorId: 1 }

  beforeEach(() => vi.clearAllMocks())

  it('books an open slot and publishes appointment-created', () => {
    schedules.availableSlots.mockReturnValue(['09:00'])
    appointments.insert.mockReturnValue(booked)
    const result = service.book({ actor: patient, patientId: 5, doctorId: 1, date: '2026-12-07', time: '09:00', reason: ' Check ' })
    expect(result.id).toBe(4)
    expect(appointments.insert).toHaveBeenCalledWith(expect.objectContaining({ reason: 'Check', status: 'booked' }))
    expect(bus.publish).toHaveBeenCalledWith('appointment-created', booked)
  })

  it('rejects a taken slot, a long reason, and a patient booking for someone else', () => {
    schedules.availableSlots.mockReturnValue(['10:00'])
    expect(() => service.book({ actor: desk, patientId: 5, doctorId: 1, date: '2026-12-07', time: '09:00', reason: '' })).toThrow('not available')
    expect(() => service.book({ actor: patient, patientId: 9, doctorId: 1, date: '2026-12-07', time: '09:00', reason: '' })).toThrow('themselves')
    schedules.availableSlots.mockReturnValue(['09:00'])
    expect(() => service.book({ actor: patient, patientId: 5, doctorId: 1, date: '2026-12-07', time: '09:00', reason: 'x'.repeat(501) })).toThrow('500')
  })

  it('cancels and reschedules live appointments and blocks finished ones', () => {
    appointments.findById.mockReturnValue(booked)
    const cancelled = { ...booked, status: 'cancelled' as const }
    appointments.update.mockReturnValue(cancelled)
    expect(service.cancel(4, patient).status).toBe('cancelled')
    expect(bus.publish).toHaveBeenCalledWith('appointment-cancelled', cancelled)
    schedules.availableSlots.mockReturnValue(['11:00'])
    appointments.update.mockReturnValue({ ...booked, startsAt: '2026-12-07T11:00' })
    expect(service.reschedule(4, desk, '2026-12-07', '11:00').startsAt).toBe('2026-12-07T11:00')
    appointments.findById.mockReturnValue({ ...booked, status: 'completed' })
    expect(() => service.cancel(4, desk)).toThrow(/completed to cancelled/)
    expect(() => service.reschedule(4, desk, '2026-12-07', '11:00')).toThrow('no longer be rescheduled')
  })

  it('confirms then completes for the assigned doctor and filters lists by role', () => {
    appointments.findById.mockReturnValue(booked)
    appointments.update.mockReturnValue({ ...booked, status: 'confirmed' })
    expect(service.confirm(4, doctor).status).toBe('confirmed')
    appointments.findById.mockReturnValue({ ...booked, status: 'confirmed' })
    appointments.update.mockReturnValue({ ...booked, status: 'completed' })
    expect(service.complete(4, doctor).status).toBe('completed')
    expect(() => service.confirm(4, patient)).toThrow('permission')
    appointments.findById.mockReturnValue(null)
    expect(() => service.get(4, desk)).toThrow('not found')
    appointments.list.mockReturnValue([booked])
    expect(service.list(patient)).toEqual([booked])
    expect(appointments.list).toHaveBeenCalledWith({ patientId: 5, date: undefined })
    expect(service.list(doctor, { date: '2026-12-07' })).toEqual([booked])
    expect(service.list({ ...doctor, doctorId: null })).toEqual([])
    expect(service.list(desk).length).toBe(1)
  })
})
