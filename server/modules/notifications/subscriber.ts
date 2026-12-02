import type { UserRepository } from '../auth/user.repository'
import type { Appointment } from '../appointments/types'
import type { AppointmentEventBus } from '../appointments/event-bus'
import type { NotificationFactory } from './factory'

export class AppointmentNotificationSubscriber {
  constructor(private readonly deps: { factory: NotificationFactory; users: UserRepository }) {}

  attach(bus: AppointmentEventBus): void {
    bus.subscribe('appointment-created', (appointment) => this.handle('created', appointment))
    bus.subscribe('appointment-cancelled', (appointment) => this.handle('cancelled', appointment))
  }

  private handle(kind: 'created' | 'cancelled', appointment: Appointment): void {
    const patient = this.deps.users.findById(appointment.patientId)
    if (!patient) return
    const subject = kind === 'created' ? 'Appointment booked' : 'Appointment cancelled'
    const body = kind === 'created'
      ? `Your appointment on ${appointment.startsAt} is booked.`
      : `Your appointment on ${appointment.startsAt} was cancelled.`
    for (const channel of this.deps.factory.channels()) {
      const to = channel === 'email' ? patient.email : channel === 'sms' ? patient.phone : String(patient.id)
      this.deps.factory.create(channel).send({ userId: patient.id, to, subject, body })
    }
  }
}
