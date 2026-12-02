import { AppError } from '../shared/errors'
import type { AppointmentStatus } from './types'

const transitions: Record<AppointmentStatus, AppointmentStatus[]> = {
  booked: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
}

export function assertTransition(from: AppointmentStatus, to: AppointmentStatus): void {
  if (!transitions[from].includes(to)) {
    throw new AppError(`Cannot change an appointment from ${from} to ${to}`, 409)
  }
}
