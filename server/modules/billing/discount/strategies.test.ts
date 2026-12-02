import { describe, expect, it } from 'vitest'
import {
  DiscountPolicy,
  InsuranceDiscount,
  LoyaltyDiscount,
  NoDiscount,
  SeniorDiscount,
  defaultDiscountPolicy,
} from './strategies'

const today = new Date(2026, 11, 2)

describe('discount strategies', () => {
  it('picks senior before insurance and loyalty, then none', () => {
    const policy = defaultDiscountPolicy()
    expect(policy.select({ dateOfBirth: '1950-01-15', loyaltyPoints: 200, insuranceProvider: 'GreenLife' }, today).code).toBe('senior')
    expect(policy.select({ dateOfBirth: '1992-02-02', loyaltyPoints: 200, insuranceProvider: 'GreenLife' }, today).code).toBe('insurance')
    expect(policy.select({ dateOfBirth: '2000-05-05', loyaltyPoints: 100, insuranceProvider: null }, today).code).toBe('loyalty')
    expect(policy.select({ dateOfBirth: '2000-05-05', loyaltyPoints: 99, insuranceProvider: '  ' }, today).code).toBe('none')
    expect(new SeniorDiscount().applies({ dateOfBirth: null, loyaltyPoints: 0, insuranceProvider: null }, today)).toBe(false)
    expect(new SeniorDiscount().discountAmount(1500)).toBe(300)
    expect(new InsuranceDiscount().discountAmount(1500)).toBe(225)
    expect(new LoyaltyDiscount().discountAmount(1000)).toBe(100)
    expect(new NoDiscount().discountAmount()).toBe(0)
    expect(new SeniorDiscount().applies({ dateOfBirth: '1966-12-02', loyaltyPoints: 0, insuranceProvider: null }, today)).toBe(true)
    expect(new SeniorDiscount().applies({ dateOfBirth: '1966-12-03', loyaltyPoints: 0, insuranceProvider: null }, today)).toBe(false)
  })

  it('fails closed when the policy list has no match', () => {
    expect(() => new DiscountPolicy([new SeniorDiscount()]).select({ dateOfBirth: '2000-01-01', loyaltyPoints: 0, insuranceProvider: null }, today)).toThrow(/fallback/)
  })
})
