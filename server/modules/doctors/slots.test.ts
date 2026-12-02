import { describe, expect, it } from 'vitest'
import { AppError } from '../shared/errors'
import { ageInYears, weekdayOf } from '../shared/time'
import { percentOff } from '../shared/money'
import { buildSlots } from './slots'

const clinic = { weekday: 1, startTime: '09:00', endTime: '12:00', slotMinutes: 30 }

describe('slot generation', () => {
  it('builds weekday slots and skips other days', () => {
    expect(weekdayOf('2026-12-07')).toBe(1)
    expect(buildSlots(clinic, '2026-12-07')).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'])
    expect(buildSlots(clinic, '2026-12-06')).toEqual([])
    expect(buildSlots({ ...clinic, slotMinutes: 0 }, '2026-12-07')).toEqual([])
  })

  it('rejects impossible dates and times', () => {
    expect(() => weekdayOf('2026-02-31')).toThrow(AppError)
    expect(() => weekdayOf('Monday')).toThrow(AppError)
    expect(() => buildSlots({ ...clinic, endTime: '25:00' }, '2026-12-07')).toThrow('HH:mm')
  })

  it('computes age and percentage discounts on whole taka', () => {
    expect(ageInYears('1966-12-02', new Date(2026, 11, 2))).toBe(60)
    expect(ageInYears('1966-12-03', new Date(2026, 11, 2))).toBe(59)
    expect(ageInYears('bad', new Date(2026, 11, 2))).toBe(-1)
    expect(percentOff(1500, 20)).toBe(300)
    expect(percentOff(1999, 15)).toBe(300)
    expect(() => percentOff(10.5, 10)).toThrow(AppError)
    expect(() => percentOff(10, 101)).toThrow(AppError)
  })
})
