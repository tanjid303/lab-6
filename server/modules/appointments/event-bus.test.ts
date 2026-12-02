import { describe, expect, it, vi } from 'vitest'
import { AppointmentEventBus } from './event-bus'
import type { Appointment } from './types'

const appointment = { id: 1 } as Appointment

describe('AppointmentEventBus', () => {
  it('notifies every subscriber and keeps going when one throws', () => {
    const bus = new AppointmentEventBus()
    const first = vi.fn(() => { throw new Error('mail down') })
    const second = vi.fn()
    bus.subscribe('appointment-created', first)
    bus.subscribe('appointment-created', second)
    bus.publish('appointment-created', appointment)
    bus.publish('appointment-cancelled', appointment)
    expect(first).toHaveBeenCalledWith(appointment)
    expect(second).toHaveBeenCalledWith(appointment)
    expect(bus.errors).toHaveLength(1)
  })
})
