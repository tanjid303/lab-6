import { describe, expect, it } from "vitest"
import { inlineDiscount } from "./inline-discount"

describe("inline discounts", () => {
  it("picks a percentage with conditionals", () => {
    const today = new Date(2026, 11, 2)
    expect(inlineDiscount({ dateOfBirth: "1950-01-15", loyaltyPoints: 0, insuranceProvider: null }, 1500, today)).toEqual({ code: "senior", discount: 300 })
    expect(inlineDiscount({ dateOfBirth: "1992-02-02", loyaltyPoints: 0, insuranceProvider: "GreenLife" }, 1500, today).code).toBe("insurance")
  })
})
