import { AppError } from './errors'

export function weekdayOf(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) throw new AppError('Date must be YYYY-MM-DD', 400)
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw new AppError('Date must be YYYY-MM-DD', 400)
  }
  return date.getDay()
}

export function ageInYears(dob: string, today: Date): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob)
  if (!match) return -1
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  let age = today.getFullYear() - year
  const currentMonth = today.getMonth() + 1
  if (currentMonth < month || (currentMonth === month && today.getDate() < day)) age -= 1
  return age
}

export function toMinutes(value: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) throw new AppError('Time must be HH:mm', 400)
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) throw new AppError('Time must be HH:mm', 400)
  return hours * 60 + minutes
}

export function fromMinutes(value: number): string {
  const hours = Math.floor(value / 60)
  const minutes = value % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function assertDate(value: string): string {
  weekdayOf(value)
  return value
}

export function assertTime(value: string): string {
  toMinutes(value)
  return value
}
