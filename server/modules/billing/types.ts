export type InvoiceStatus = 'unpaid' | 'paid' | 'void'

export interface Invoice {
  id: number
  appointmentId: number
  patientId: number
  patientName: string
  subtotal: number
  discount: number
  discountCode: string
  total: number
  currency: string
  note: string
  status: InvoiceStatus
  createdAt: string
}

export interface Payment {
  id: number
  invoiceId: number
  gateway: string
  externalRef: string
  amount: number
  status: string
  createdAt: string
}
