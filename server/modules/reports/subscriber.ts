import type { Appointment } from '../appointments/types'
import type { AppointmentEventBus } from '../appointments/event-bus'
import type { ReportRepository } from './report.repository'

export class ReportSubscriber {
  constructor(private readonly events: ReportRepository) {}

  attach(bus: AppointmentEventBus): void {
    bus.subscribe('appointment-created', (appointment) => this.record('appointment-created', appointment))
    bus.subscribe('appointment-cancelled', (appointment) => this.record('appointment-cancelled', appointment))
  }

  private record(eventName: string, appointment: Appointment): void {
    const happenedAt = eventName === 'appointment-cancelled' ? appointment.updatedAt : appointment.createdAt
    this.events.insert({
      eventName,
      appointmentId: appointment.id,
      happenedAt,
      detail: appointment.startsAt,
    })
  }
}
