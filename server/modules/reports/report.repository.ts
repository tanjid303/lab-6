import type Database from 'better-sqlite3'

export interface ReportEvent {
  id: number
  eventName: string
  appointmentId: number
  happenedAt: string
  detail: string
}

interface ReportEventRow {
  id: number
  event_name: string
  appointment_id: number
  happened_at: string
  detail: string
}

function mapEvent(row: ReportEventRow): ReportEvent {
  return {
    id: row.id,
    eventName: row.event_name,
    appointmentId: row.appointment_id,
    happenedAt: row.happened_at,
    detail: row.detail,
  }
}

export class ReportRepository {
  constructor(private readonly db: Database.Database) {}

  insert(input: { eventName: string; appointmentId: number; happenedAt: string; detail: string }): ReportEvent {
    const result = this.db.prepare(`
      INSERT INTO report_events (event_name, appointment_id, happened_at, detail) VALUES (?, ?, ?, ?)
    `).run(input.eventName, input.appointmentId, input.happenedAt, input.detail)
    const row = this.db.prepare(`
      SELECT id, event_name, appointment_id, happened_at, detail FROM report_events WHERE id = ?
    `).get(Number(result.lastInsertRowid)) as ReportEventRow
    return mapEvent(row)
  }

  listByDate(date: string): ReportEvent[] {
    const rows = this.db.prepare(`
      SELECT id, event_name, appointment_id, happened_at, detail
      FROM report_events WHERE substr(happened_at, 1, 10) = ? ORDER BY id
    `).all(date) as ReportEventRow[]
    return rows.map(mapEvent)
  }
}
