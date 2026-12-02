import type { Role } from '../shared/types'

export interface AuthUser {
  id: number
  name: string
  email: string
  phone: string
  role: Role
  dateOfBirth: string | null
  loyaltyPoints: number
  insuranceProvider: string | null
  doctorId: number | null
}

export interface UserWithSecret extends AuthUser {
  passwordHash: string
}
