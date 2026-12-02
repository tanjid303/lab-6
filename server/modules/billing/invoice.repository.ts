import type Database from 'better-sqlite3'
import type { Invoice, InvoiceStatus, Payment } from './types'

interface InvoiceRow {
  id: number
  appointment_id: number
  patient_id: number
  patient_name: string
  subtotal: number
  discount: number
  discount_code: string
  total: number
  currency: string
  note: string
  status: InvoiceStatus
  created_at: string
}

interface PaymentRow {
  id: number
  invoice_id: number
  gateway: string
  external_ref: string
  amount: number
  status: string
  created_at: string
}

function mapInvoice(row: InvoiceRow): Invoice {
  return {
    id: row.id,
    appointmentId: row.appointment_id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    subtotal: row.subtotal,
    discount: row.discount,
    discountCode: row.discount_code,
    total: row.total,
    currency: row.currency,
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
  }
}

function mapPayment(row: PaymentRow): Payment {
  return {
    id: row.id,
    invoiceId: row.invoice_id,
    gateway: row.gateway,
    externalRef: row.external_ref,
    amount: row.amount,
    status: row.status,
    createdAt: row.created_at,
  }
}

const invoiceSelect = `
  SELECT i.id, i.appointment_id, i.patient_id, u.name AS patient_name, i.subtotal, i.discount,
         i.discount_code, i.total, i.currency, i.note, i.status, i.created_at
  FROM invoices i JOIN users u ON u.id = i.patient_id
`

export interface NewInvoice {
  appointmentId: number
  patientId: number
  subtotal: number
  discount: number
  discountCode: string
  total: number
  currency: string
  note: string
  status: InvoiceStatus
  createdAt: string
}

export interface NewPayment {
  invoiceId: number
  gateway: string
  externalRef: string
  amount: number
  status: string
  createdAt: string
}

export class InvoiceRepository {
  constructor(private readonly db: Database.Database) {}

  insert(input: NewInvoice): Invoice {
    const result = this.db.prepare(`
      INSERT INTO invoices (
        appointment_id, patient_id, subtotal, discount, discount_code, total, currency, note, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      input.appointmentId,
      input.patientId,
      input.subtotal,
      input.discount,
      input.discountCode,
      input.total,
      input.currency,
      input.note,
      input.status,
      input.createdAt,
    )
    return this.require(Number(result.lastInsertRowid))
  }

  findById(id: number): Invoice | null {
    const row = this.db.prepare(`${invoiceSelect} WHERE i.id = ?`).get(id) as InvoiceRow | undefined
    return row ? mapInvoice(row) : null
  }

  findByAppointment(appointmentId: number): Invoice | null {
    const row = this.db.prepare(`${invoiceSelect} WHERE i.appointment_id = ?`).get(appointmentId) as InvoiceRow | undefined
    return row ? mapInvoice(row) : null
  }

  listBetween(from: string, to: string): Invoice[] {
    const rows = this.db.prepare(`
      ${invoiceSelect}
      WHERE substr(i.created_at, 1, 10) >= ? AND substr(i.created_at, 1, 10) <= ?
      ORDER BY i.id
    `).all(from, to) as InvoiceRow[]
    return rows.map(mapInvoice)
  }

  listForPatient(patientId: number): Invoice[] {
    const rows = this.db.prepare(`${invoiceSelect} WHERE i.patient_id = ? ORDER BY i.id DESC`).all(patientId) as InvoiceRow[]
    return rows.map(mapInvoice)
  }

  listAll(): Invoice[] {
    const rows = this.db.prepare(`${invoiceSelect} ORDER BY i.id DESC`).all() as InvoiceRow[]
    return rows.map(mapInvoice)
  }

  markPaid(invoiceId: number, payment: NewPayment): Invoice {
    const write = this.db.transaction(() => {
      this.db.prepare(`
        INSERT INTO payments (invoice_id, gateway, external_ref, amount, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(payment.invoiceId, payment.gateway, payment.externalRef, payment.amount, payment.status, payment.createdAt)
      this.db.prepare(`UPDATE invoices SET status = 'paid' WHERE id = ?`).run(invoiceId)
    })
    write()
    return this.require(invoiceId)
  }

  private require(id: number): Invoice {
    const found = this.findById(id)
    if (!found) throw new Error(`Invoice ${id} was not found after write`)
    return found
  }
}

export class PaymentRepository {
  constructor(private readonly db: Database.Database) {}

  insert(payment: NewPayment): Payment {
    const result = this.db.prepare(`
      INSERT INTO payments (invoice_id, gateway, external_ref, amount, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(payment.invoiceId, payment.gateway, payment.externalRef, payment.amount, payment.status, payment.createdAt)
    const row = this.db.prepare(`
      SELECT id, invoice_id, gateway, external_ref, amount, status, created_at FROM payments WHERE id = ?
    `).get(Number(result.lastInsertRowid)) as PaymentRow
    return mapPayment(row)
  }

  listForInvoice(invoiceId: number): Payment[] {
    const rows = this.db.prepare(`
      SELECT id, invoice_id, gateway, external_ref, amount, status, created_at
      FROM payments WHERE invoice_id = ? ORDER BY id
    `).all(invoiceId) as PaymentRow[]
    return rows.map(mapPayment)
  }
}
