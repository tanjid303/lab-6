export interface SessionUser {
  id: number
  name: string
  email: string
  phone: string
  role: 'admin' | 'doctor' | 'receptionist' | 'patient'
  dateOfBirth: string | null
  loyaltyPoints: number
  insuranceProvider: string | null
  doctorId: number | null
}

export function useSessionUser() {
  return useState<SessionUser | null>('sessionUser', () => null)
}

export function readError(error: unknown): string {
  if (typeof error === 'object' && error && 'data' in error) {
    const data = (error as { data?: { error?: string } }).data
    if (data?.error) return data.error
  }
  if (error instanceof Error && error.message) return error.message
  return 'Something went wrong'
}
