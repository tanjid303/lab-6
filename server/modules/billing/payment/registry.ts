import { AppError } from '../../shared/errors'
import type { PaymentGateway } from './gateway'

export class PaymentGatewayRegistry {
  private readonly gateways = new Map<string, PaymentGateway>()

  register(name: string, gateway: PaymentGateway): void {
    this.gateways.set(name, gateway)
  }

  get(name: string): PaymentGateway {
    const gateway = this.gateways.get(name)
    if (!gateway) throw new AppError(`Unknown payment gateway: ${name}`, 400)
    return gateway
  }
}
