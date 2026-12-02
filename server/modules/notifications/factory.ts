import { AppError } from '../shared/errors'
import type { Notifier, NotifierCreator } from './notifier'

export class NotificationFactory {
  private readonly creators = new Map<string, NotifierCreator>()

  register(channel: string, creator: NotifierCreator): void {
    this.creators.set(channel, creator)
  }

  create(channel: string): Notifier {
    const creator = this.creators.get(channel)
    if (!creator) throw new AppError(`Unknown notification channel: ${channel}`, 500)
    return creator.createNotifier()
  }

  channels(): string[] {
    return [...this.creators.keys()]
  }
}
