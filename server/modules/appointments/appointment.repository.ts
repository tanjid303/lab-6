import type Database from 'better-sqlite3'
import type { Appointment, AppointmentStatus } from './types'

interface AppointmentRow {
  id: number
  patient_id: number
  patient_name: string
  doctor_id: number
  doctor_name: string
  starts_at: string
  status: AppointmentStatus
  reason: string
  created_at: string
  updated_at: string
  invoice_id: number | null
}

function mapAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    doctorId: row.doctor_id,
    doctorName: row.doctor_name,
    startsAt: row.starts_at,
    status: row.status,
    reason: row.reason,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    invoiceId: row.invoice_id,
  }
}

const appointmentSelect = `
  SELECT a.id, a.patient_id, p.name AS patient_name, a.doctor_id, du.name AS doctor_name,
         a.starts_at, a.status, a.reason, a.created_at, a.updated_at, i.id AS invoice_id
  FROM appointments a
  JOIN users p ON p.id = a.patient_id
  JOIN doctors d ON d.id = a.doctor_id
  JOIN users du ON du.id = d.user_id
  LEFT JOIN invoices i ON i.appointment_id = a.id
`

export interface NewAppointment {
  patientId: number
  doctorId: number
  startsAt: string
  status: AppointmentStatus
  reason: string
  createdAt: string
  updatedAt: string
}

export class AppointmentRepository {
  constructor(private readonly db: Database.Database) {}

  insert(input: NewAppointment): Appointment {
    const result = this.db.prepare(`
      INSERT INTO appointments (patient_id, doctor_id, starts_at, status, reason, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(input.patientId, input.doctorId, input.startsAt, input.status, input.reason, input.createdAt, input.updatedAt)
    return this.require(Number(result.lastInsertRowid))
  }

  update(appointment: Appointment): Appointment {
    this.db.prepare(`
      UPDATE appointments SET starts_at = ?, status = ?, reason = ?, updated_at = ? WHERE id = ?
    `).run(appointment.startsAt, appointment.status, appointment.reason, appointment.updatedAt, appointment.id)
    return this.require(appointment.id)
  }

  findById(id: number): Appointment | null {
    const row = this.db.prepare(`${appointmentSelect} WHERE a.id = ?`).get(id) as AppointmentRow | undefined
    return row ? mapAppointment(row) : null
  }

  list(filter: { patientId?: number; doctorId?: number; date?: string }): Appointment[] {
    const clauses: string[] = []
    const params: unknown[] = []
    if (filter.patientId !== undefined) {
      clauses.push('a.patient_id = ?')
      params.push(filter.patientId)
    }
    if (filter.doctorId !== undefined) {
      clauses.push('a.doctor_id = ?')
      params.push(filter.doctorId)
    }
    if (filter.date !== undefined) {
      clauses.push("substr(a.starts_at, 1, 10) = ?")
      params.push(filter.date)
    }
    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : ''
    const rows = this.db.prepare(`${appointmentSelect} ${where} ORDER BY a.starts_at`).all(...params) as AppointmentRow[]
    return rows.map(mapAppointment)
  }

  isSlotTaken(doctorId: number, startsAt: string, exceptId?: number): boolean {
    const row = this.db.prepare(`
      SELECT id FROM appointments
      WHERE doctor_id = ? AND starts_at = ? AND status != 'cancelled' AND id != ?
    `).get(doctorId, startsAt, exceptId ?? -1) as { id: number } | undefined
    return Boolean(row)
  }

  takenStarts(doctorId: number, date: string, exceptAppointmentId?: number): string[] {
    const rows = this.db.prepare(`
      SELECT starts_at FROM appointments
      WHERE doctor_id = ? AND substr(starts_at, 1, 10) = ? AND status != 'cancelled' AND id != ?
    `).all(doctorId, date, exceptAppointmentId ?? -1) as { starts_at: string }[]
    return rows.map((row) => row.starts_at)
  }

  private require(id: number): Appointment {
    const found = this.findById(id)
    if (!found) throw new Error(`Appointment ${id} was not found after write`)
    return found
  }
}
