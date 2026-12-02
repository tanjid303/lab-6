import { describe, expect, it } from 'vitest'
import { assertTransition } from './lifecycle'

describe('appointment lifecycle', () => {
  it('allows the clinical path and blocks finished appointments', () => {
    expect(() => assertTransition('booked', 'confirmed')).not.toThrow()
    expect(() => assertTransition('booked', 'cancelled')).not.toThrow()
    expect(() => assertTransition('confirmed', 'completed')).not.toThrow()
    expect(() => assertTransition('completed', 'cancelled')).toThrow(/completed to cancelled/)
    expect(() => assertTransition('cancelled', 'booked')).toThrow(/cancelled to booked/)
    expect(() => assertTransition('booked', 'completed')).toThrow(/booked to completed/)
  })
})
