import type Database from 'better-sqlite3'
import type { NotificationEntry } from './notifier'

export interface Notification {
  id: number
  userId: number
  channel: string
  subject: string
  body: string
  createdAt: string
  readAt: string | null
}

interface NotificationRow {
  id: number
  user_id: number
  channel: string
  subject: string
  body: string
  created_at: string
  read_at: string | null
}

function mapNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    channel: row.channel,
    subject: row.subject,
    body: row.body,
    createdAt: row.created_at,
    readAt: row.read_at,
  }
}

export class NotificationRepository {
  constructor(private readonly db: Database.Database) {}

  append(entry: NotificationEntry): void {
    this.db.prepare(`
      INSERT INTO notifications (user_id, channel, subject, body, created_at) VALUES (?, ?, ?, ?, ?)
    `).run(entry.userId, entry.channel, entry.subject, entry.body, entry.createdAt)
  }

  listForUser(userId: number): Notification[] {
    const rows = this.db.prepare(`
      SELECT id, user_id, channel, subject, body, created_at, read_at
      FROM notifications WHERE user_id = ? ORDER BY id DESC
    `).all(userId) as NotificationRow[]
    return rows.map(mapNotification)
  }

  listAll(): Notification[] {
    const rows = this.db.prepare(`
      SELECT id, user_id, channel, subject, body, created_at, read_at
      FROM notifications ORDER BY id DESC
    `).all() as NotificationRow[]
    return rows.map(mapNotification)
  }

  findById(id: number): Notification | null {
    const row = this.db.prepare(`
      SELECT id, user_id, channel, subject, body, created_at, read_at FROM notifications WHERE id = ?
    `).get(id) as NotificationRow | undefined
    return row ? mapNotification(row) : null
  }

  markRead(id: number, readAt: string): Notification | null {
    this.db.prepare('UPDATE notifications SET read_at = ? WHERE id = ?').run(readAt, id)
    return this.findById(id)
  }
}
