import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defaultDiscountPolicy } from './discount/strategies'
import { INVOICE_CURRENCY, INVOICE_NOTE, InvoiceService } from './invoice'
import type { Invoice } from './types'

const today = new Date(2026, 11, 2)
const clock = { now: vi.fn(() => today) }
const desk = { id: 3, role: 'receptionist' as const, doctorId: null }
const patientActor = { id: 5, role: 'patient' as const, doctorId: null }
const appointment = {
  id: 8,
  patientId: 5,
  patientName: 'Rahim Uddin',
  doctorId: 1,
  doctorName: 'Dr. Farhan Ahmed',
  startsAt: '2026-12-07T09:00',
  status: 'booked' as const,
  reason: '',
  createdAt: today.toISOString(),
  updatedAt: today.toISOString(),
  invoiceId: null,
}
const rahim = {
  id: 5,
  name: 'Rahim Uddin',
  email: 'patient@clinicflow.local',
  phone: '017',
  role: 'patient' as const,
  dateOfBirth: '1950-01-15',
  loyaltyPoints: 0,
  insuranceProvider: null,
  doctorId: null,
}
const invoice: Invoice = {
  id: 3,
  appointmentId: 8,
  patientId: 5,
  patientName: 'Rahim Uddin',
  subtotal: 1500,
  discount: 300,
  discountCode: 'senior',
  total: 1200,
  currency: INVOICE_CURRENCY,
  note: INVOICE_NOTE,
  status: 'unpaid',
  createdAt: today.toISOString(),
}

describe('InvoiceService', () => {
  const invoices = {
    insert: vi.fn(),
    findById: vi.fn(),
    findByAppointment: vi.fn(),
    listBetween: vi.fn(),
    listForPatient: vi.fn(),
    listAll: vi.fn(),
    markPaid: vi.fn(),
  }
  const payments = { insert: vi.fn(), listForInvoice: vi.fn(() => []) }
  const appointments = { findById: vi.fn() }
  const doctors = { findById: vi.fn(), list: vi.fn(), schedules: vi.fn() }
  const users = { findById: vi.fn(), findByEmail: vi.fn(), listByRole: vi.fn() }
  const gateway = { charge: vi.fn() }
  const service = new InvoiceService({
    invoices: invoices as never,
    payments: payments as never,
    appointments: appointments as never,
    doctors: doctors as never,
    users: users as never,
    discounts: defaultDiscountPolicy(),
    clock,
  })

  beforeEach(() => vi.clearAllMocks())

  it('applies the senior strategy and reuses an existing invoice', () => {
    invoices.findByAppointment.mockReturnValue(null)
    appointments.findById.mockReturnValue(appointment)
    doctors.findById.mockReturnValue({ id: 1, userId: 2, name: 'Dr', email: 'd@c', specialty: 'Cardiology', fee: 1500 })
    users.findById.mockReturnValue(rahim)
    invoices.insert.mockReturnValue(invoice)
    payments.listForInvoice.mockReturnValue([])
    const created = service.createForAppointment(8, desk)
    expect(created.invoice).toMatchObject({ discountCode: 'senior', discount: 300, total: 1200, note: INVOICE_NOTE })
    invoices.findByAppointment.mockReturnValue(invoice)
    invoices.findById.mockReturnValue(invoice)
    expect(service.createForAppointment(8, desk).invoice.id).toBe(3)
    expect(() => service.createForAppointment(8, patientActor)).toThrow('permission')
  })

  it('refuses a cancelled appointment and a missing patient', () => {
    invoices.findByAppointment.mockReturnValue(null)
    appointments.findById.mockReturnValue({ ...appointment, status: 'cancelled' })
    expect(() => service.createForAppointment(8, desk)).toThrow('cannot be billed')
    appointments.findById.mockReturnValue(appointment)
    doctors.findById.mockReturnValue(null)
    expect(() => service.createForAppointment(8, desk)).toThrow('Doctor not found')
    doctors.findById.mockReturnValue({ id: 1, fee: 1500 })
    users.findById.mockReturnValue(null)
    expect(() => service.createForAppointment(8, desk)).toThrow('Patient not found')
  })

  it('records a declined payment and skips a second charge after success', () => {
    let stored = invoice
    invoices.findById.mockImplementation(() => stored)
    payments.listForInvoice.mockReturnValue([])
    gateway.charge.mockReturnValue({ ok: false, transactionId: '' })
    expect(() => service.pay(3, desk, gateway, 'bkash')).toThrow('declined')
    expect(payments.insert).toHaveBeenCalledWith(expect.objectContaining({ status: 'failed' }))
    expect(invoices.markPaid).not.toHaveBeenCalled()
    gateway.charge.mockReturnValue({ ok: true, transactionId: 'BK1' })
    invoices.markPaid.mockImplementation(() => {
      stored = { ...invoice, status: 'paid' }
      return stored
    })
    expect(service.pay(3, desk, gateway, 'bkash').invoice.status).toBe('paid')
    gateway.charge.mockClear()
    expect(service.pay(3, desk, gateway, 'bkash').invoice.status).toBe('paid')
    expect(gateway.charge).not.toHaveBeenCalled()
    stored = { ...invoice, status: 'void' }
    expect(() => service.pay(3, desk, gateway, 'bkash')).toThrow('cannot be paid')
    invoices.findById.mockReturnValue(null)
    expect(() => service.get(3, desk)).toThrow('not found')
    invoices.listForPatient.mockReturnValue([invoice])
    expect(service.list(patientActor)).toEqual([invoice])
    invoices.listAll.mockReturnValue([invoice])
    expect(service.list(desk)).toEqual([invoice])
    expect(() => service.list({ id: 2, role: 'doctor', doctorId: 1 })).toThrow('permission')
  })
})
