import { AppError } from './errors'

export function percentOff(amount: number, percent: number): number {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new AppError('Amount must be a non-negative whole number of taka', 400)
  }
  if (!Number.isInteger(percent) || percent < 0 || percent > 100) {
    throw new AppError('Percent must be an integer from 0 to 100', 400)
  }
  return Math.round((amount * percent) / 100)
}
