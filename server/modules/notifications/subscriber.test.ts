import { describe, expect, it, vi } from 'vitest'
import { AppointmentEventBus } from '../appointments/event-bus'
import type { Appointment } from '../appointments/types'
import { AppointmentNotificationSubscriber } from './subscriber'

const { emailSend, smsSend } = vi.hoisted(() => ({ emailSend: vi.fn(), smsSend: vi.fn() }))

vi.mock('./notifier', async () => {
  const actual = await vi.importActual<typeof import('./notifier')>('./notifier')
  class LoggingEmailTransport {
    readonly deliveries: unknown[] = []
    deliver(to: string, subject: string, body: string) {
      emailSend(to, subject, body)
    }
  }
  class LoggingSmsTransport {
    readonly deliveries: unknown[] = []
    deliver(to: string, body: string) {
      smsSend(to, body)
    }
  }
  return { ...actual, LoggingEmailTransport, LoggingSmsTransport }
})

describe('notification providers are isolated behind mocks', () => {
  it('calls the mocked email and sms transports through their creators', async () => {
    const { LoggingEmailTransport, LoggingSmsTransport } = await import('./notifier')
    const { EmailNotifierCreator, SmsNotifierCreator } = await import('./creators')
    const log = { append: vi.fn() }
    const clock = { now: vi.fn(() => new Date('2026-12-02T00:00:00.000Z')) }
    new EmailNotifierCreator(new LoggingEmailTransport(), log, clock).send({
      userId: 1,
      to: 'a@b.c',
      subject: 'S',
      body: 'B',
    })
    new SmsNotifierCreator(new LoggingSmsTransport(), log, clock).send({ userId: 1, to: '017', subject: 'S', body: 'B' })
    expect(emailSend).toHaveBeenCalledWith('a@b.c', 'S', 'B')
    expect(smsSend).toHaveBeenCalledWith('017', 'B')
  })
})

describe('AppointmentNotificationSubscriber', () => {
  it('sends on every registered channel and skips a missing patient', () => {
    const send = vi.fn()
    const factory = {
      channels: () => ['email', 'sms'],
      create: vi.fn(() => ({ channel: 'email', send })),
      register: vi.fn(),
    }
    const users = { findById: vi.fn() }
    users.findById.mockReturnValue({ id: 5, email: 'patient@clinicflow.local', phone: '017', name: 'Rahim Uddin' })
    const bus = new AppointmentEventBus()
    new AppointmentNotificationSubscriber({ factory: factory as never, users: users as never }).attach(bus)
    const appointment = { id: 1, patientId: 5, startsAt: '2026-12-07T09:00' } as Appointment
    bus.publish('appointment-created', appointment)
    expect(send).toHaveBeenCalledTimes(2)
    expect(factory.create).toHaveBeenCalledWith('sms')
    users.findById.mockReturnValue(null)
    bus.publish('appointment-cancelled', appointment)
    expect(send).toHaveBeenCalledTimes(2)
  })
})
