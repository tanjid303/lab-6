export type AppointmentStatus = 'booked' | 'confirmed' | 'completed' | 'cancelled'
export type AppointmentEventName = 'appointment-created' | 'appointment-cancelled'

export interface Appointment {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  startsAt: string
  status: AppointmentStatus
  reason: string
  createdAt: string
  updatedAt: string
  invoiceId: number | null
}
