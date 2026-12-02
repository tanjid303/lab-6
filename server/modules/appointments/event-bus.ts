import type { Appointment, AppointmentEventName } from './types'

type Handler = (appointment: Appointment) => void

export class AppointmentEventBus {
  private readonly handlers = new Map<AppointmentEventName, Handler[]>()
  readonly errors: { event: AppointmentEventName; error: unknown }[] = []

  subscribe(event: AppointmentEventName, handler: Handler): void {
    const list = this.handlers.get(event) ?? []
    list.push(handler)
    this.handlers.set(event, list)
  }

  publish(event: AppointmentEventName, appointment: Appointment): void {
    for (const handler of this.handlers.get(event) ?? []) {
      try {
        handler(appointment)
      } catch (error) {
        this.errors.push({ event, error })
      }
    }
  }
}
