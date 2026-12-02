import type { Clock } from '../shared/types'
import {
  NotifierCreator,
  type EmailTransport,
  type Notifier,
  type NotificationLog,
  type OutboundMessage,
  type SmsTransport,
} from './notifier'

class EmailNotifier implements Notifier {
  readonly channel = 'email'

  constructor(
    private readonly transport: EmailTransport,
    private readonly log: NotificationLog,
    private readonly clock: Clock,
  ) {}

  send(message: OutboundMessage): void {
    this.transport.deliver(message.to, message.subject, message.body)
    this.log.append({
      userId: message.userId,
      channel: this.channel,
      subject: message.subject,
      body: message.body,
      createdAt: this.clock.now().toISOString(),
    })
  }
}

class SmsNotifier implements Notifier {
  readonly channel = 'sms'

  constructor(
    private readonly transport: SmsTransport,
    private readonly log: NotificationLog,
    private readonly clock: Clock,
  ) {}

  send(message: OutboundMessage): void {
    this.transport.deliver(message.to, message.body)
    this.log.append({
      userId: message.userId,
      channel: this.channel,
      subject: message.subject,
      body: message.body,
      createdAt: this.clock.now().toISOString(),
    })
  }
}

class InAppNotifier implements Notifier {
  readonly channel = 'in_app'

  constructor(
    private readonly log: NotificationLog,
    private readonly clock: Clock,
  ) {}

  send(message: OutboundMessage): void {
    this.log.append({
      userId: message.userId,
      channel: this.channel,
      subject: message.subject,
      body: message.body,
      createdAt: this.clock.now().toISOString(),
    })
  }
}

export class EmailNotifierCreator extends NotifierCreator {
  constructor(
    private readonly transport: EmailTransport,
    private readonly log: NotificationLog,
    private readonly clock: Clock,
  ) {
    super()
  }

  createNotifier(): Notifier {
    return new EmailNotifier(this.transport, this.log, this.clock)
  }
}

export class SmsNotifierCreator extends NotifierCreator {
  constructor(
    private readonly transport: SmsTransport,
    private readonly log: NotificationLog,
    private readonly clock: Clock,
  ) {
    super()
  }

  createNotifier(): Notifier {
    return new SmsNotifier(this.transport, this.log, this.clock)
  }
}

export class InAppNotifierCreator extends NotifierCreator {
  constructor(
    private readonly log: NotificationLog,
    private readonly clock: Clock,
  ) {
    super()
  }

  createNotifier(): Notifier {
    return new InAppNotifier(this.log, this.clock)
  }
}
