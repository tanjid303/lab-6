export interface ChargeRequest {
  amount: number
  currency: string
  reference: string
}

export interface ChargeResult {
  ok: boolean
  transactionId: string
}

export interface PaymentGateway {
  charge(input: ChargeRequest): ChargeResult
}

export interface BkashPaymentRequest {
  wallet: string
  amountTaka: number
  merchantInvoice: string
}

export interface BkashPaymentResponse {
  trxID: string
  transactionStatus: string
  amount: number
}

export interface BkashClient {
  makePayment(input: BkashPaymentRequest): BkashPaymentResponse
}
