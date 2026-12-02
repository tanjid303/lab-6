import { describe, expect, it } from 'vitest'
import { AppError } from '../shared/errors'
import {
  assertCanBook,
  assertCanChangeAppointment,
  assertCanProgress,
  assertCanViewAppointment,
  assertCanViewInvoice,
  assertRole,
} from './access'

const patient = { id: 5, role: 'patient' as const, doctorId: null }
const other = { id: 6, role: 'patient' as const, doctorId: null }
const doctor = { id: 2, role: 'doctor' as const, doctorId: 1 }
const desk = { id: 3, role: 'receptionist' as const, doctorId: null }
const appointment = { patientId: 5, doctorId: 1 }

describe('access rules', () => {
  it('lets a patient book only for themselves and lets the desk book anyone', () => {
    expect(() => assertCanBook(patient, 5)).not.toThrow()
    expect(() => assertCanBook(patient, 6)).toThrow('themselves')
    expect(() => assertCanBook(doctor, 5)).toThrow('book')
    expect(() => assertCanBook(desk, 6)).not.toThrow()
  })

  it('hides appointments and invoices from the wrong person', () => {
    expect(() => assertCanViewAppointment(other, appointment)).toThrow(AppError)
    expect(() => assertCanViewAppointment(patient, appointment)).not.toThrow()
    expect(() => assertCanViewAppointment(doctor, appointment)).not.toThrow()
    expect(() => assertCanViewAppointment({ ...doctor, doctorId: 9 }, appointment)).toThrow(AppError)
    expect(() => assertCanViewInvoice(patient, { patientId: 5 })).not.toThrow()
    expect(() => assertCanViewInvoice(other, { patientId: 5 })).toThrow(AppError)
    expect(() => assertCanViewInvoice(doctor, { patientId: 5 })).toThrow(AppError)
    expect(() => assertRole(patient, ['admin'])).toThrow('permission')
    expect(() => assertRole(desk, ['receptionist', 'admin'])).not.toThrow()
  })

  it('allows the owning patient, assigned doctor, and desk to change an appointment', () => {
    expect(() => assertCanChangeAppointment(patient, appointment)).not.toThrow()
    expect(() => assertCanChangeAppointment(doctor, appointment)).not.toThrow()
    expect(() => assertCanChangeAppointment(other, appointment)).toThrow(AppError)
    expect(() => assertCanProgress(patient, appointment)).toThrow(AppError)
    expect(() => assertCanProgress(doctor, appointment)).not.toThrow()
    expect(() => assertCanProgress({ ...doctor, doctorId: null }, appointment)).toThrow(AppError)
    expect(() => assertCanProgress(desk, appointment)).not.toThrow()
  })
})
