import type { BkashClient, ChargeRequest, ChargeResult, PaymentGateway } from './gateway'

export class BkashPaymentAdapter implements PaymentGateway {
  constructor(
    private readonly sdk: BkashClient,
    private readonly wallet: string,
  ) {}

  charge(input: ChargeRequest): ChargeResult {
    const response = this.sdk.makePayment({
      wallet: this.wallet,
      amountTaka: input.amount,
      merchantInvoice: input.reference,
    })
    return {
      ok: response.transactionStatus === 'Completed' && response.trxID.length > 0,
      transactionId: response.trxID,
    }
  }
}
