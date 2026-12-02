import { assertCanViewInvoice, assertRole } from '../auth/access'
import type { AppointmentRepository } from '../appointments/appointment.repository'
import type { UserRepository } from '../auth/user.repository'
import type { DoctorRepository } from '../doctors/doctor.repository'
import { AppError } from '../shared/errors'
import type { Actor, Clock } from '../shared/types'
import type { DiscountPolicy } from './discount/strategies'
import type { InvoiceRepository, PaymentRepository } from './invoice.repository'
import type { PaymentGateway } from './payment/gateway'
import type { Invoice, Payment } from './types'

export const INVOICE_CURRENCY = 'BDT'
<<<<<<< HEAD
export const INVOICE_NOTE = 'VAT is included in the consultation fee.'
=======
export const INVOICE_NOTE = 'Amounts are in Bangladeshi Taka.'
>>>>>>> origin/main

export interface InvoiceView {
  invoice: Invoice
  payments: Payment[]
}

export class InvoiceService {
  constructor(
    private readonly deps: {
      invoices: InvoiceRepository
      payments: PaymentRepository
      appointments: AppointmentRepository
      doctors: DoctorRepository
      users: UserRepository
      discounts: DiscountPolicy
      clock: Clock
    },
  ) {}

  createForAppointment(appointmentId: number, actor: Actor): InvoiceView {
    assertRole(actor, ['receptionist', 'admin'])
    const existing = this.deps.invoices.findByAppointment(appointmentId)
    if (existing) return this.view(existing.id, actor)
    const appointment = this.deps.appointments.findById(appointmentId)
    if (!appointment || appointment.status === 'cancelled') throw new AppError('Appointment cannot be billed', 409)
    const doctor = this.deps.doctors.findById(appointment.doctorId)
    if (!doctor) throw new AppError('Doctor not found', 404)
    const patient = this.deps.users.findById(appointment.patientId)
    if (!patient) throw new AppError('Patient not found', 404)
    const strategy = this.deps.discounts.select(patient, this.deps.clock.now())
    const subtotal = doctor.fee
    const discount = strategy.discountAmount(subtotal)
    const invoice = this.deps.invoices.insert({
      appointmentId,
      patientId: patient.id,
      subtotal,
      discount,
      discountCode: strategy.code,
      total: subtotal - discount,
      currency: INVOICE_CURRENCY,
      note: INVOICE_NOTE,
      status: 'unpaid',
      createdAt: this.deps.clock.now().toISOString(),
    })
    return { invoice, payments: [] }
  }

  get(id: number, actor: Actor): InvoiceView {
    return this.view(id, actor)
  }

  list(actor: Actor): Invoice[] {
    if (actor.role === 'patient') return this.deps.invoices.listForPatient(actor.id)
    assertRole(actor, ['admin', 'receptionist'])
    return this.deps.invoices.listAll()
  }

  pay(invoiceId: number, actor: Actor, gateway: PaymentGateway, gatewayName: string): InvoiceView {
    assertRole(actor, ['receptionist', 'admin'])
    const invoice = this.require(invoiceId)
    if (invoice.status === 'paid') return this.view(invoiceId, actor)
    if (invoice.status !== 'unpaid') throw new AppError('Invoice cannot be paid', 409)
    if (invoice.total <= 0) throw new AppError('Invoice total must be positive', 400)
    const now = this.deps.clock.now().toISOString()
    const result = gateway.charge({
      amount: invoice.total,
      currency: invoice.currency,
      reference: `INV-${invoice.id}`,
    })
    if (!result.ok) {
      this.deps.payments.insert({
        invoiceId: invoice.id,
        gateway: gatewayName,
        externalRef: result.transactionId,
        amount: invoice.total,
        status: 'failed',
        createdAt: now,
      })
      throw new AppError('Payment was declined', 402)
    }
    this.deps.invoices.markPaid(invoice.id, {
      invoiceId: invoice.id,
      gateway: gatewayName,
      externalRef: result.transactionId,
      amount: invoice.total,
      status: 'paid',
      createdAt: now,
    })
    return this.view(invoice.id, actor)
  }

  private view(id: number, actor: Actor): InvoiceView {
    const invoice = this.require(id)
    assertCanViewInvoice(actor, invoice)
    return { invoice, payments: this.deps.payments.listForInvoice(id) }
  }

  private require(id: number): Invoice {
    const invoice = this.deps.invoices.findById(id)
    if (!invoice) throw new AppError('Invoice not found', 404)
    return invoice
  }
}
