import { describe, expect, it, vi } from 'vitest'
import { ScheduleService } from './schedule.service'

const farhan = { id: 1, userId: 2, name: 'Dr. Farhan Ahmed', email: 'doctor@clinicflow.local', specialty: 'Cardiology', fee: 1500 }

describe('ScheduleService', () => {
  it('hides slots that are already taken and rejects an unknown doctor', () => {
    const doctors = {
      list: vi.fn(() => [farhan]),
      findById: vi.fn((_id: number) => farhan),
      schedules: vi.fn(() => [{ id: 1, doctorId: 1, weekday: 1, startTime: '09:00', endTime: '10:00', slotMinutes: 30 }]),
    }
    const appointments = { takenStarts: vi.fn(() => ['2026-12-07T09:00']) }
    const service = new ScheduleService({ doctors: doctors as never, appointments })
    expect(service.availableSlots(1, '2026-12-07')).toEqual(['09:30'])
    expect(service.listDoctors()[0]?.schedules).toHaveLength(1)
    doctors.findById.mockReturnValue(null)
    expect(() => service.availableSlots(99, '2026-12-07')).toThrow('Doctor not found')
  })
})
