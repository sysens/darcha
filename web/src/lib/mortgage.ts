/** Annuitet: har oy bir xil to'lov. rate — yillik foiz (masalan 18), months — muddat. */
export function monthlyPayment(principal: number, rate: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = rate / 1200;
  return r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
}
