import { AppError } from '../shared/errors'
import { buildSlots } from './slots'
import type { DoctorRepository } from './doctor.repository'
import type { DoctorProfile } from './types'

export interface TakenSlots {
  takenStarts(doctorId: number, date: string, exceptAppointmentId?: number): string[]
}

export class ScheduleService {
  constructor(private readonly deps: { doctors: DoctorRepository; appointments: TakenSlots }) {}

  listDoctors(): DoctorProfile[] {
    return this.deps.doctors.list().map((doctor) => ({
      ...doctor,
      schedules: this.deps.doctors.schedules(doctor.id),
    }))
  }

  availableSlots(doctorId: number, date: string, exceptAppointmentId?: number): string[] {
    const doctor = this.deps.doctors.findById(doctorId)
    if (!doctor) throw new AppError('Doctor not found', 404)
    const offered = this.deps.doctors.schedules(doctorId).flatMap((schedule) => buildSlots(schedule, date))
    const taken = new Set(this.deps.appointments.takenStarts(doctorId, date, exceptAppointmentId))
    return offered.filter((time) => !taken.has(`${date}T${time}`))
  }
}
