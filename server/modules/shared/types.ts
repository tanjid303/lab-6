export type Role = 'admin' | 'doctor' | 'receptionist' | 'patient'

export interface Actor {
  id: number
  role: Role
  doctorId: number | null
}

export interface Clock {
  now(): Date
}

export const systemClock: Clock = {
  now: () => new Date(),
}
