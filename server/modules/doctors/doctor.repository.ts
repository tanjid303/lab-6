import type Database from 'better-sqlite3'
import type { Doctor, Schedule } from './types'

interface DoctorRow {
  id: number
  user_id: number
  name: string
  email: string
  specialty: string
  fee: number
}

interface ScheduleRow {
  id: number
  doctor_id: number
  weekday: number
  start_time: string
  end_time: string
  slot_minutes: number
}

function mapDoctor(row: DoctorRow): Doctor {
  return { id: row.id, userId: row.user_id, name: row.name, email: row.email, specialty: row.specialty, fee: row.fee }
}

function mapSchedule(row: ScheduleRow): Schedule {
  return {
    id: row.id,
    doctorId: row.doctor_id,
    weekday: row.weekday,
    startTime: row.start_time,
    endTime: row.end_time,
    slotMinutes: row.slot_minutes,
  }
}

export class DoctorRepository {
  constructor(private readonly db: Database.Database) {}

  list(): Doctor[] {
    const rows = this.db.prepare(`
      SELECT d.id, d.user_id, u.name, u.email, d.specialty, d.fee
      FROM doctors d JOIN users u ON u.id = d.user_id
      ORDER BY u.name
    `).all() as DoctorRow[]
    return rows.map(mapDoctor)
  }

  findById(id: number): Doctor | null {
    const row = this.db.prepare(`
      SELECT d.id, d.user_id, u.name, u.email, d.specialty, d.fee
      FROM doctors d JOIN users u ON u.id = d.user_id
      WHERE d.id = ?
    `).get(id) as DoctorRow | undefined
    return row ? mapDoctor(row) : null
  }

  schedules(doctorId: number): Schedule[] {
    const rows = this.db.prepare(`
      SELECT id, doctor_id, weekday, start_time, end_time, slot_minutes
      FROM schedules WHERE doctor_id = ? ORDER BY weekday, start_time
    `).all(doctorId) as ScheduleRow[]
    return rows.map(mapSchedule)
  }
}
