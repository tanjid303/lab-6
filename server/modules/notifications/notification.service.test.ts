import { describe, expect, it, vi } from 'vitest'
import { NotificationService } from './notification.service'

describe('NotificationService', () => {
  it('lists by role and marks a notification read for its owner', () => {
    const notifications = {
      listAll: vi.fn(() => [{ id: 1 }]),
      listForUser: vi.fn(() => [{ id: 2 }]),
      findById: vi.fn(),
      markRead: vi.fn(),
      append: vi.fn(),
    }
    const clock = { now: vi.fn(() => new Date('2026-12-02T00:00:00.000Z')) }
    const service = new NotificationService({ notifications: notifications as never, clock })
    const desk = { id: 3, role: 'receptionist' as const, doctorId: null }
    const patient = { id: 5, role: 'patient' as const, doctorId: null }
    expect(service.list(desk)).toEqual([{ id: 1 }])
    expect(service.list(patient)).toEqual([{ id: 2 }])
    notifications.findById.mockReturnValue(null)
    expect(() => service.markRead(9, patient)).toThrow('not found')
    notifications.findById.mockReturnValue({ id: 2, userId: 8 })
    expect(() => service.markRead(2, patient)).toThrow('permission')
    notifications.findById.mockReturnValue({ id: 2, userId: 5 })
    notifications.markRead.mockReturnValue({ id: 2, readAt: '2026-12-02T00:00:00.000Z' })
    expect(service.markRead(2, patient).readAt).toBe('2026-12-02T00:00:00.000Z')
    notifications.markRead.mockReturnValue(null)
    expect(() => service.markRead(2, desk)).toThrow('not found')
  })
})
