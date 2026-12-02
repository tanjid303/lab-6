import { describe, expect, it, vi } from 'vitest'
import { EmailNotifierCreator, InAppNotifierCreator, SmsNotifierCreator } from './creators'
import { NotificationFactory } from './factory'

describe('NotificationFactory', () => {
  it('creates a new notifier for each send and refuses an unknown channel', () => {
    const email = { deliver: vi.fn() }
    const sms = { deliver: vi.fn() }
    const log = { append: vi.fn() }
    const clock = { now: vi.fn(() => new Date('2026-12-02T00:00:00.000Z')) }
    const factory = new NotificationFactory()
    const emailCreator = new EmailNotifierCreator(email, log, clock)
    factory.register('email', emailCreator)
    factory.register('sms', new SmsNotifierCreator(sms, log, clock))
    factory.register('in_app', new InAppNotifierCreator(log, clock))
    const first = factory.create('email')
    const second = factory.create('email')
    expect(first).not.toBe(second)
    const message = { userId: 5, to: 'patient@clinicflow.local', subject: 'Hi', body: 'Body' }
    first.send(message)
    emailCreator.send({ ...message, to: 'other@clinicflow.local' })
    factory.create('sms').send({ ...message, to: '017' })
    factory.create('in_app').send(message)
    expect(email.deliver).toHaveBeenCalledWith('patient@clinicflow.local', 'Hi', 'Body')
    expect(sms.deliver).toHaveBeenCalledWith('017', 'Body')
    expect(log.append).toHaveBeenCalledTimes(4)
    expect(factory.channels()).toEqual(['email', 'sms', 'in_app'])
    expect(() => factory.create('fax')).toThrow(/fax/)
  })
})
