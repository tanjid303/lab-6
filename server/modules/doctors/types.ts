export interface Doctor {
  id: number
  userId: number
  name: string
  email: string
  specialty: string
  fee: number
}

export interface Schedule {
  id: number
  doctorId: number
  weekday: number
  startTime: string
  endTime: string
  slotMinutes: number
}

export interface DoctorProfile extends Doctor {
  schedules: Schedule[]
}
