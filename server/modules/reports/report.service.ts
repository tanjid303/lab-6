import { assertRole } from '../auth/access'
import type { Appointment } from '../appointments/types'
import type { AppointmentRepository } from '../appointments/appointment.repository'
import type { Invoice } from '../billing/types'
import type { InvoiceRepository } from '../billing/invoice.repository'
import { AppError } from '../shared/errors'
import type { Actor } from '../shared/types'
import { assertDate } from '../shared/time'
import type { ReportEvent, ReportRepository } from './report.repository'

export interface DailyReport {
  date: string
  total: number
  active: number
  cancelled: number
  appointments: Appointment[]
  events: ReportEvent[]
}

export interface RevenueReport {
  from: string
  to: string
  invoiceCount: number
  paidCount: number
  discounts: number
  collected: number
}

export class ReportService {
  constructor(
    private readonly deps: {
      appointments: AppointmentRepository
      invoices: InvoiceRepository
      events: ReportRepository
    },
  ) {}

  daily(actor: Actor, date: string): DailyReport {
    assertRole(actor, ['admin', 'receptionist'])
    assertDate(date)
    const appointments = this.deps.appointments.list({ date })
    return {
      date,
      total: appointments.length,
      active: appointments.filter((appointment) => appointment.status !== 'cancelled').length,
      cancelled: appointments.filter((appointment) => appointment.status === 'cancelled').length,
      appointments,
      events: this.deps.events.listByDate(date),
    }
  }

  revenue(actor: Actor, from: string, to: string): RevenueReport {
    assertRole(actor, ['admin', 'receptionist'])
    assertDate(from)
    assertDate(to)
    if (from > to) throw new AppError('from must be on or before to', 400)
    const invoices = this.deps.invoices.listBetween(from, to)
    return summarize(from, to, invoices)
  }
}

export function summarize(from: string, to: string, invoices: Invoice[]): RevenueReport {
  const paid = invoices.filter((invoice) => invoice.status === 'paid')
  return {
    from,
    to,
    invoiceCount: invoices.length,
    paidCount: paid.length,
    discounts: invoices.reduce((sum, invoice) => sum + invoice.discount, 0),
    collected: paid.reduce((sum, invoice) => sum + invoice.total, 0),
  }
}
