import type { BkashClient, BkashPaymentRequest, BkashPaymentResponse } from './gateway'

export class BkashSdk implements BkashClient {
  constructor(private readonly ids: () => string) {}

  makePayment(input: BkashPaymentRequest): BkashPaymentResponse {
    if (!input.wallet || input.amountTaka <= 0 || input.merchantInvoice.trim().length === 0) {
      return { trxID: '', transactionStatus: 'Failed', amount: input.amountTaka }
    }
    return { trxID: this.ids(), transactionStatus: 'Completed', amount: input.amountTaka }
  }
}
