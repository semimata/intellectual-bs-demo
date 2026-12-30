// Client for the external payment gateway. Every charge carries an idempotency key.
// 外部の決済サービスのクライアント。
export type ChargeRequest = { orderId: string; amount: number; currency: "JPY" | "USD"; idempotencyKey: string };
export type ChargeResult = { ok: true; chargeId: string } | { ok: false; retryable: boolean; reason: string };

export const MAX_RETRIES = 3;

export async function charge(baseUrl: string, apiKey: string, req: ChargeRequest): Promise<ChargeResult> {
  const res = await fetch(`${baseUrl}/charges`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Idempotency-Key": req.idempotencyKey, "Content-Type": "application/json" },
    body: JSON.stringify({ order_id: req.orderId, amount: req.amount, currency: req.currency }),
  });
  if (res.ok) return { ok: true, chargeId: ((await res.json()) as { id: string }).id };
  return { ok: false, retryable: res.status >= 500 || res.status === 429, reason: `HTTP ${res.status}` };
}
