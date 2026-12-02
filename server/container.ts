import { AuthService, randomTokens } from './modules/auth/auth.service'
import { SessionRepository, UserRepository } from './modules/auth/user.repository'
import { AppointmentRepository } from './modules/appointments/appointment.repository'
import { AppointmentEventBus } from './modules/appointments/event-bus'
import { AppointmentService } from './modules/appointments/appointment.service'
import { defaultDiscountPolicy } from './modules/billing/discount/strategies'
import { InvoiceRepository, PaymentRepository } from './modules/billing/invoice.repository'
import { InvoiceService } from './modules/billing/invoice'
import { BkashPaymentAdapter } from './modules/billing/payment/bkash-adapter'
import { BkashSdk } from './modules/billing/payment/bkash-sdk'
import { PaymentGatewayRegistry } from './modules/billing/payment/registry'
import { DoctorRepository } from './modules/doctors/doctor.repository'
import { ScheduleService } from './modules/doctors/schedule.service'
import { NotificationRepository } from './modules/notifications/notification.repository'
import { NotificationService } from './modules/notifications/notification.service'
import { EmailNotifierCreator, InAppNotifierCreator, SmsNotifierCreator } from './modules/notifications/creators'
import { NotificationFactory } from './modules/notifications/factory'
import { AppointmentNotificationSubscriber } from './modules/notifications/subscriber'
import { LoggingEmailTransport, LoggingSmsTransport } from './modules/notifications/notifier'
import { ReportRepository } from './modules/reports/report.repository'
import { ReportService } from './modules/reports/report.service'
import { ReportSubscriber } from './modules/reports/subscriber'
import type { Clock } from './modules/shared/types'
import { systemClock } from './modules/shared/types'
import type Database from 'better-sqlite3'
import { DatabaseProvider } from './db/connection'

export interface Container {
  auth: AuthService
  schedules: ScheduleService
  appointments: AppointmentService
  invoices: InvoiceService
  notifications: NotificationService
  reports: ReportService
  gateways: PaymentGatewayRegistry
  bus: AppointmentEventBus
}

interface ClinicGlobal {
  __clinicflowContainer?: Container
}

export function buildContainer(db: Database.Database, clock: Clock = systemClock): Container {
  const users = new UserRepository(db)
  const sessions = new SessionRepository(db)
  const doctors = new DoctorRepository(db)
  const appointmentsRepo = new AppointmentRepository(db)
  const invoices = new InvoiceRepository(db)
  const payments = new PaymentRepository(db)
  const notificationRepo = new NotificationRepository(db)
  const reportEvents = new ReportRepository(db)
  const schedules = new ScheduleService({ doctors, appointments: appointmentsRepo })
  const bus = new AppointmentEventBus()
  const factory = new NotificationFactory()
  const emailLog = new LoggingEmailTransport()
  const smsLog = new LoggingSmsTransport()
  factory.register('in_app', new InAppNotifierCreator(notificationRepo, clock))
  factory.register('email', new EmailNotifierCreator(emailLog, notificationRepo, clock))
  factory.register('sms', new SmsNotifierCreator(smsLog, notificationRepo, clock))
  new AppointmentNotificationSubscriber({ factory, users }).attach(bus)
  new ReportSubscriber(reportEvents).attach(bus)
  const gateways = new PaymentGatewayRegistry()
  gateways.register('bkash', new BkashPaymentAdapter(new BkashSdk(() => `BK${Date.now()}`), '01700000000'))
  return {
    auth: new AuthService({ users, sessions, clock, tokens: randomTokens }),
    schedules,
    appointments: new AppointmentService({ appointments: appointmentsRepo, schedules, bus, clock }),
    invoices: new InvoiceService({
      invoices,
      payments,
      appointments: appointmentsRepo,
      doctors,
      users,
      discounts: defaultDiscountPolicy(),
      clock,
    }),
    notifications: new NotificationService({ notifications: notificationRepo, clock }),
    reports: new ReportService({ appointments: appointmentsRepo, invoices, events: reportEvents }),
    gateways,
    bus,
  }
}

export function getContainer(): Container {
  const bag = globalThis as ClinicGlobal
  if (!bag.__clinicflowContainer) bag.__clinicflowContainer = buildContainer(DatabaseProvider.getInstance().db)
  return bag.__clinicflowContainer
}
