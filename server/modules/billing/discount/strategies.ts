import { ageInYears } from '../../shared/time'
import { percentOff } from '../../shared/money'

export interface PricingProfile {
  dateOfBirth: string | null
  loyaltyPoints: number
  insuranceProvider: string | null
}

export interface DiscountStrategy {
  readonly code: string
  applies(profile: PricingProfile, today: Date): boolean
  discountAmount(subtotal: number): number
}

export class SeniorDiscount implements DiscountStrategy {
  readonly code = 'senior'

  applies(profile: PricingProfile, today: Date): boolean {
    if (!profile.dateOfBirth) return false
    return ageInYears(profile.dateOfBirth, today) >= 60
  }

  discountAmount(subtotal: number): number {
    return percentOff(subtotal, 20)
  }
}

export class InsuranceDiscount implements DiscountStrategy {
  readonly code = 'insurance'

  applies(profile: PricingProfile): boolean {
    return Boolean(profile.insuranceProvider && profile.insuranceProvider.trim().length > 0)
  }

  discountAmount(subtotal: number): number {
    return percentOff(subtotal, 15)
  }
}

export class LoyaltyDiscount implements DiscountStrategy {
  readonly code = 'loyalty'

  applies(profile: PricingProfile): boolean {
    return profile.loyaltyPoints >= 100
  }

  discountAmount(subtotal: number): number {
    return percentOff(subtotal, 10)
  }
}

export class NoDiscount implements DiscountStrategy {
  readonly code = 'none'

  applies(): boolean {
    return true
  }

  discountAmount(): number {
    return 0
  }
}

export class DiscountPolicy {
  constructor(private readonly strategies: DiscountStrategy[]) {}

  select(profile: PricingProfile, today: Date): DiscountStrategy {
    const match = this.strategies.find((strategy) => strategy.applies(profile, today))
    if (!match) throw new Error('Discount policy has no fallback')
    return match
  }
}

export function defaultDiscountPolicy(): DiscountPolicy {
  return new DiscountPolicy([
    new SeniorDiscount(),
    new InsuranceDiscount(),
    new LoyaltyDiscount(),
    new NoDiscount(),
  ])
}
