export const JASA_JASPREK: Record<number, number> = {
  1: 1000,
  2: 1500,
  3: 2000,
  4: 2500,
  5: 3000,
};

export const ONGKIR_DEFAULT = 0;
export const ONGKIR_JAUH = 2000;
export const EXPRESS_FEE = 1000;

export function calculateJasprekFee(
  totalGeprek: number,
  distance: number = 0,
  isExpress: boolean = false
): number {
  let fee = JASA_JASPREK[Math.min(totalGeprek, 5)] || 3000;

  if (distance > 5) {
    fee += ONGKIR_JAUH;
  }

  if (isExpress) {
    fee += EXPRESS_FEE;
  }

  return fee;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function generateOrderId(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const time = now.toTimeString().slice(0, 8).replace(/:/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `JSP-${date}-${time.slice(0, 4)}${random}`;
}
