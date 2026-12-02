export function inlineDiscount(profile, subtotal, today) {
  let age = -1
  if (profile.dateOfBirth) {
    const [year, month, day] = profile.dateOfBirth.split("-").map(Number)
    age = today.getFullYear() - year
    if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1
  }
  if (age >= 60) return { code: "senior", discount: Math.round(subtotal * 0.2) }
  else if (profile.insuranceProvider && profile.insuranceProvider.trim()) return { code: "insurance", discount: Math.round(subtotal * 0.15) }
  else if (profile.loyaltyPoints >= 100) return { code: "loyalty", discount: Math.round(subtotal * 0.1) }
  else return { code: "none", discount: 0 }
}
