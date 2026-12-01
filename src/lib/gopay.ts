// Client untuk GoPay Merchant Gateway (gopay-api-gateaway)
// Docs: https://github.com/ahmadzakiyox/gopay-api-gateaway

const GATEWAY_URL = process.env.GOPAY_GATEWAY_URL || 'http://localhost:3001';
const GATEWAY_KEY = process.env.GOPAY_API_KEY || '';

function gatewayHeaders(): HeadersInit {
  return { 'X-Api-Key': GATEWAY_KEY, 'Content-Type': 'application/json' };
}

export interface GopayQris {
  qris_id: string;
  trx_id: string;
  qris_code: string;
  qris_url: string;
  amount: number;
  expires_at: string;
}

/** Buat QRIS dinamis (EMVCo) dari QRIS statis merchant. QR valid 5 menit. */
export async function createGopayQris(amount: number): Promise<GopayQris> {
  const res = await fetch(`${GATEWAY_URL}/create-qris`, {
    method: 'POST',
    headers: gatewayHeaders(),
    body: JSON.stringify({ amount }),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success || !data?.data?.qris_code) {
    throw new Error(data?.message || data?.error || `Gateway error (${res.status})`);
  }

  return data.data;
}

export interface GopayCheckResult {
  paid: boolean;
  transaction?: {
    transaction_id: string;
    order_id: string;
    amount: number;
    payment_type: string;
    transaction_time: string;
  };
}

/**
 * Cek apakah pembayaran sudah masuk (mutasi GoPay merchant).
 * trx_id memastikan dua payment dengan nominal sama tidak saling klaim.
 * forceFresh=true → tembus cache gateway (dipakai tombol "Cek Pembayaran" manual).
 * startedAt (ISO) → hanya transaksi sejak order dibuat yang boleh di-klaim,
 *   supaya pembayaran lama tidak mengklaim order baru dengan nominal sama.
 */
export async function checkGopayPayment(
  amount: number,
  trxId: string,
  forceFresh = false,
  startedAt?: string
): Promise<GopayCheckResult> {
  const params = new URLSearchParams({ amount: String(amount), trx_id: trxId });
  if (forceFresh) params.set('fresh', '1');
  if (startedAt) params.set('startTime', startedAt);
  const res = await fetch(`${GATEWAY_URL}/check-payment?${params.toString()}`, {
    headers: gatewayHeaders(),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw new Error(data?.message || `Gateway error (${res.status})`);
  }

  return { paid: !!data.paid, transaction: data.transaction };
}

/** Cek sesi token GoBiz masih aktif atau tidak. */
export async function gopayTokenStatus(): Promise<{ valid: boolean; message: string }> {
  try {
    const res = await fetch(`${GATEWAY_URL}/token-status`, {
      headers: gatewayHeaders(),
      cache: 'no-store',
    });
    const data = await res.json().catch(() => null);
    return {
      valid: !!data?.success && data?.data?.token_status === 'valid',
      message: data?.data?.message || 'Gateway tidak merespons',
    };
  } catch {
    return { valid: false, message: 'Gateway GoPay tidak bisa diakses' };
  }
}
