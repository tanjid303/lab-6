export interface OutboundMessage {
  userId: number
  to: string
  subject: string
  body: string
}

export interface Notifier {
  readonly channel: string
  send(message: OutboundMessage): void
}

export abstract class NotifierCreator {
  abstract createNotifier(): Notifier

  send(message: OutboundMessage): void {
    this.createNotifier().send(message)
  }
}

export interface EmailTransport {
  deliver(to: string, subject: string, body: string): void
}

export interface SmsTransport {
  deliver(to: string, body: string): void
}

export class LoggingEmailTransport implements EmailTransport {
  readonly deliveries: { to: string; subject: string; body: string }[] = []

  deliver(to: string, subject: string, body: string): void {
    this.deliveries.push({ to, subject, body })
  }
}

export class LoggingSmsTransport implements SmsTransport {
  readonly deliveries: { to: string; body: string }[] = []

  deliver(to: string, body: string): void {
    this.deliveries.push({ to, body })
  }
}

export interface NotificationEntry {
  userId: number
  channel: string
  subject: string
  body: string
  createdAt: string
}

export interface NotificationLog {
  append(entry: NotificationEntry): void
}
