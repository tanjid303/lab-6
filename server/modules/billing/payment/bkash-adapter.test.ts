import { describe, expect, it, vi } from 'vitest'
import { BkashPaymentAdapter } from './bkash-adapter'
import { BkashSdk } from './bkash-sdk'
import { PaymentGatewayRegistry } from './registry'

describe('BkashPaymentAdapter', () => {
  it('maps the clinic charge onto the bKash SDK shape', () => {
    const sdk = { makePayment: vi.fn(() => ({ trxID: 'BK9', transactionStatus: 'Completed', amount: 1200 })) }
    const adapter = new BkashPaymentAdapter(sdk, '01700000000')
    expect(adapter.charge({ amount: 1200, currency: 'BDT', reference: 'INV-4' })).toEqual({ ok: true, transactionId: 'BK9' })
    expect(sdk.makePayment).toHaveBeenCalledWith({ wallet: '01700000000', amountTaka: 1200, merchantInvoice: 'INV-4' })
    sdk.makePayment.mockReturnValue({ trxID: '', transactionStatus: 'Failed', amount: 1200 })
    expect(adapter.charge({ amount: 1200, currency: 'BDT', reference: 'INV-4' }).ok).toBe(false)
  })

  it('uses the fake SDK success and failure results', () => {
    const sdk = new BkashSdk(() => 'BK100')
    expect(new BkashPaymentAdapter(sdk, '017').charge({ amount: 500, currency: 'BDT', reference: 'INV-1' })).toEqual({
      ok: true,
      transactionId: 'BK100',
    })
    expect(sdk.makePayment({ wallet: '', amountTaka: 0, merchantInvoice: '' }).transactionStatus).toBe('Failed')
    expect(() => new PaymentGatewayRegistry().get('stripe')).toThrow(/stripe/)
  })
})
