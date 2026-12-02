import type Database from 'better-sqlite3'
import { hashPassword } from '../modules/auth/password'
import { defaultDiscountPolicy } from '../modules/billing/discount/strategies'
import { INVOICE_CURRENCY, INVOICE_NOTE } from '../modules/billing/invoice'

interface NewUser {
  name: string
  email: string
  phone: string
  password: string
  role: 'admin' | 'doctor' | 'receptionist' | 'patient'
  dateOfBirth: string | null
  loyaltyPoints: number
  insuranceProvider: string | null
}

const DEMO_USERS: NewUser[] = [
  { name: 'Amina Karim', email: 'admin@clinicflow.local', phone: '01710000001', password: 'Admin#123', role: 'admin', dateOfBirth: null, loyaltyPoints: 0, insuranceProvider: null },
  { name: 'Dr. Farhan Ahmed', email: 'doctor@clinicflow.local', phone: '01710000002', password: 'Doctor#123', role: 'doctor', dateOfBirth: '1984-04-12', loyaltyPoints: 0, insuranceProvider: null },
  { name: 'Dr. Nadia Rahman', email: 'nadia@clinicflow.local', phone: '01710000003', password: 'Doctor#123', role: 'doctor', dateOfBirth: '1990-09-02', loyaltyPoints: 0, insuranceProvider: null },
  { name: 'Nusrat Jahan', email: 'reception@clinicflow.local', phone: '01710000004', password: 'Reception#123', role: 'receptionist', dateOfBirth: '1995-01-20', loyaltyPoints: 0, insuranceProvider: null },
  { name: 'Rahim Uddin', email: 'patient@clinicflow.local', phone: '01711000001', password: 'Patient#123', role: 'patient', dateOfBirth: '1950-01-15', loyaltyPoints: 0, insuranceProvider: null },
  { name: 'Sadia Islam', email: 'loyalty@clinicflow.local', phone: '01711000002', password: 'Patient#123', role: 'patient', dateOfBirth: '2000-05-05', loyaltyPoints: 150, insuranceProvider: null },
  { name: 'Karim Hassan', email: 'insured@clinicflow.local', phone: '01711000003', password: 'Patient#123', role: 'patient', dateOfBirth: '1992-02-02', loyaltyPoints: 0, insuranceProvider: 'GreenLife' },
]

export function seed(db: Database.Database, today = new Date()): void {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@clinicflow.local')
  if (existing) return
  const insertUser = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, role, date_of_birth, loyalty_points, insurance_provider)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const ids = new Map<string, number>()
  const writeUsers = db.transaction(() => {
    for (const user of DEMO_USERS) {
      const result = insertUser.run(
        user.name,
        user.email,
        user.phone,
        hashPassword(user.password),
        user.role,
        user.dateOfBirth,
        user.loyaltyPoints,
        user.insuranceProvider,
      )
      ids.set(user.email, Number(result.lastInsertRowid))
    }
  })
  writeUsers()

  const farhan = db.prepare(`
    INSERT INTO doctors (user_id, specialty, fee) VALUES (?, 'Cardiology', 1500)
  `).run(ids.get('doctor@clinicflow.local'))
  const nadia = db.prepare(`
    INSERT INTO doctors (user_id, specialty, fee) VALUES (?, 'Dermatology', 1200)
  `).run(ids.get('nadia@clinicflow.local'))
  const insertSchedule = db.prepare(`
    INSERT INTO schedules (doctor_id, weekday, start_time, end_time, slot_minutes) VALUES (?, ?, '09:00', '12:00', 30)
  `)
  for (const doctorId of [Number(farhan.lastInsertRowid), Number(nadia.lastInsertRowid)]) {
    for (let weekday = 1; weekday <= 5; weekday += 1) insertSchedule.run(doctorId, weekday)
  }

  const patientId = ids.get('patient@clinicflow.local') ?? 0
  const now = today.toISOString()
  const appointment = db.prepare(`
    INSERT INTO appointments (patient_id, doctor_id, starts_at, status, reason, created_at, updated_at)
    VALUES (?, ?, '2026-12-01T09:00', 'confirmed', 'Annual review', ?, ?)
  `).run(patientId, Number(farhan.lastInsertRowid), now, now)
  const patient = DEMO_USERS.find((user) => user.email === 'patient@clinicflow.local')
  const strategy = defaultDiscountPolicy().select(
    {
      dateOfBirth: patient?.dateOfBirth ?? null,
      loyaltyPoints: patient?.loyaltyPoints ?? 0,
      insuranceProvider: patient?.insuranceProvider ?? null,
    },
    today,
  )
  const subtotal = 1500
  const discount = strategy.discountAmount(subtotal)
  db.prepare(`
    INSERT INTO invoices (
      appointment_id, patient_id, subtotal, discount, discount_code, total, currency, note, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'unpaid', ?)
  `).run(
    Number(appointment.lastInsertRowid),
    patientId,
    subtotal,
    discount,
    strategy.code,
    subtotal - discount,
    INVOICE_CURRENCY,
    INVOICE_NOTE,
    now,
  )
  db.prepare(`
    INSERT INTO notifications (user_id, channel, subject, body, created_at)
    VALUES (?, 'in_app', 'Welcome to ClinicFlow', 'Your patient record is ready.', ?)
  `).run(patientId, now)
}
