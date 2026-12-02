import {
  assertCanBook,
  assertCanChangeAppointment,
  assertCanProgress,
  assertCanViewAppointment,
} from '../auth/access'
import type { ScheduleService } from '../doctors/schedule.service'
import { AppError } from '../shared/errors'
import type { Actor, Clock } from '../shared/types'
import { assertDate, assertTime } from '../shared/time'
import type { AppointmentRepository } from './appointment.repository'
import type { AppointmentEventBus } from './event-bus'
import { assertTransition } from './lifecycle'
import type { Appointment, AppointmentStatus } from './types'

export class AppointmentService {
  constructor(
    private readonly deps: {
      appointments: AppointmentRepository
      schedules: ScheduleService
      bus: AppointmentEventBus
      clock: Clock
    },
  ) {}

  book(input: { actor: Actor; patientId: number; doctorId: number; date: string; time: string; reason: string }): Appointment {
    assertCanBook(input.actor, input.patientId)
    this.assertFree(input.doctorId, input.date, input.time)
    const now = this.deps.clock.now().toISOString()
    const appointment = this.deps.appointments.insert({
      patientId: input.patientId,
      doctorId: input.doctorId,
      startsAt: `${input.date}T${input.time}`,
      status: 'booked',
      reason: this.cleanReason(input.reason),
      createdAt: now,
      updatedAt: now,
    })
    this.deps.bus.publish('appointment-created', appointment)
    return appointment
  }

  reschedule(id: number, actor: Actor, date: string, time: string): Appointment {
    const current = this.requireVisible(id, actor)
    assertCanChangeAppointment(actor, current)
    if (current.status !== 'booked' && current.status !== 'confirmed') {
      throw new AppError('This appointment can no longer be rescheduled', 409)
    }
    this.assertFree(current.doctorId, date, time, current.id)
    return this.deps.appointments.update({
      ...current,
      startsAt: `${date}T${time}`,
      updatedAt: this.deps.clock.now().toISOString(),
    })
  }

  cancel(id: number, actor: Actor): Appointment {
    return this.transition(id, actor, 'cancelled', true)
  }

  confirm(id: number, actor: Actor): Appointment {
    return this.transition(id, actor, 'confirmed', false)
  }

  complete(id: number, actor: Actor): Appointment {
    return this.transition(id, actor, 'completed', false)
  }

  list(actor: Actor, filter: { date?: string } = {}): Appointment[] {
    if (actor.role === 'patient') return this.deps.appointments.list({ patientId: actor.id, date: filter.date })
    if (actor.role === 'doctor') {
      if (actor.doctorId === null) return []
      return this.deps.appointments.list({ doctorId: actor.doctorId, date: filter.date })
    }
    return this.deps.appointments.list({ date: filter.date })
  }

  get(id: number, actor: Actor): Appointment {
    return this.requireVisible(id, actor)
  }

  private transition(id: number, actor: Actor, status: AppointmentStatus, publishCancel: boolean): Appointment {
    const current = this.requireVisible(id, actor)
    if (status === 'cancelled') assertCanChangeAppointment(actor, current)
    else assertCanProgress(actor, current)
    assertTransition(current.status, status)
    const updated = this.deps.appointments.update({
      ...current,
      status,
      updatedAt: this.deps.clock.now().toISOString(),
    })
    if (publishCancel) this.deps.bus.publish('appointment-cancelled', updated)
    return updated
  }

  private requireVisible(id: number, actor: Actor): Appointment {
    const current = this.deps.appointments.findById(id)
    if (!current) throw new AppError('Appointment not found', 404)
    assertCanViewAppointment(actor, current)
    return current
  }

  private assertFree(doctorId: number, date: string, time: string, exceptId?: number): void {
    assertDate(date)
    assertTime(time)
    const open = this.deps.schedules.availableSlots(doctorId, date, exceptId)
    if (!open.includes(time)) throw new AppError('That slot is not available', 409)
  }

  private cleanReason(reason: string): string {
    const trimmed = reason.trim()
    if (trimmed.length > 500) throw new AppError('Reason must be 500 characters or fewer', 400)
    return trimmed
  }
}
