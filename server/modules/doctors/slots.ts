import { fromMinutes, toMinutes, weekdayOf } from '../shared/time'
import type { Schedule } from './types'

export function buildSlots(schedule: Pick<Schedule, 'weekday' | 'startTime' | 'endTime' | 'slotMinutes'>, date: string): string[] {
  if (weekdayOf(date) !== schedule.weekday) return []
  if (!Number.isInteger(schedule.slotMinutes) || schedule.slotMinutes <= 0) return []
  const start = toMinutes(schedule.startTime)
  const end = toMinutes(schedule.endTime)
  const slots: string[] = []
  for (let cursor = start; cursor + schedule.slotMinutes <= end; cursor += schedule.slotMinutes) {
    slots.push(fromMinutes(cursor))
  }
  return slots
}
