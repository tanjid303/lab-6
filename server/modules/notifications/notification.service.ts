import { assertRole } from '../auth/access'
import { AppError } from '../shared/errors'
import type { Actor, Clock } from '../shared/types'
import type { Notification, NotificationRepository } from './notification.repository'

export class NotificationService {
  constructor(private readonly deps: { notifications: NotificationRepository; clock: Clock }) {}

  list(actor: Actor): Notification[] {
    if (actor.role === 'admin' || actor.role === 'receptionist') return this.deps.notifications.listAll()
    return this.deps.notifications.listForUser(actor.id)
  }

  markRead(id: number, actor: Actor): Notification {
    const current = this.deps.notifications.findById(id)
    if (!current) throw new AppError('Notification not found', 404)
    if (actor.role !== 'admin' && actor.role !== 'receptionist' && current.userId !== actor.id) {
      throw new AppError('You do not have permission to update this notification', 403)
    }
    assertRole(actor, ['admin', 'doctor', 'receptionist', 'patient'])
    const updated = this.deps.notifications.markRead(id, this.deps.clock.now().toISOString())
    if (!updated) throw new AppError('Notification not found', 404)
    return updated
  }
}
