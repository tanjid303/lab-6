import type { Role } from '../shared/types'
import { AppError } from '../shared/errors'
import type { Actor } from '../shared/types'

export function assertRole(actor: { role: Role }, allowed: Role[]): void {
  if (!allowed.includes(actor.role)) throw new AppError('You do not have permission to do that', 403)
}

export function assertCanBook(actor: Actor, patientId: number): void {
  if (actor.role === 'patient') {
    if (actor.id !== patientId) throw new AppError('Patients can only book for themselves', 403)
    return
  }
  if (actor.role === 'receptionist' || actor.role === 'admin') return
  throw new AppError('You do not have permission to book appointments', 403)
}

export function assertCanViewAppointment(actor: Actor, appointment: { patientId: number; doctorId: number }): void {
  if (actor.role === 'admin' || actor.role === 'receptionist') return
  if (actor.role === 'patient' && actor.id === appointment.patientId) return
  if (actor.role === 'doctor' && actor.doctorId === appointment.doctorId) return
  throw new AppError('You do not have permission to view this appointment', 403)
}

export function assertCanChangeAppointment(actor: Actor, appointment: { patientId: number; doctorId: number }): void {
  if (actor.role === 'admin' || actor.role === 'receptionist') return
  if (actor.role === 'patient' && actor.id === appointment.patientId) return
  if (actor.role === 'doctor' && actor.doctorId === appointment.doctorId) return
  throw new AppError('You do not have permission to change this appointment', 403)
}

export function assertCanProgress(actor: Actor, appointment: { doctorId: number }): void {
  if (actor.role === 'admin' || actor.role === 'receptionist') return
  if (actor.role === 'doctor' && actor.doctorId === appointment.doctorId) return
  throw new AppError('You do not have permission to update this appointment', 403)
}

export function assertCanViewInvoice(actor: Actor, invoice: { patientId: number }): void {
  if (actor.role === 'admin' || actor.role === 'receptionist') return
  if (actor.role === 'patient' && actor.id === invoice.patientId) return
  throw new AppError('You do not have permission to view this invoice', 403)
}
