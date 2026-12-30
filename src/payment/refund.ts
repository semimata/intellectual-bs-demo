// Refunds through the payment provider's API.
// 返金 API の呼び出し。
export type RefundRequest = { chargeId: string; amount?: number; reason: "requested_by_customer" | "duplicate" | "fraudulent" };
export type RefundResult = { ok: true; refundId: string } | { ok: false; reason: string };

export async function refund(baseUrl: string, apiKey: string, req: RefundRequest): Promise<RefundResult> {
  const res = await fetch(`${baseUrl}/v1/refunds`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `refund-${req.chargeId}-${req.amount ?? "full"}` },
    body: JSON.stringify({ charge: req.chargeId, amount: req.amount, reason: req.reason }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` };
  const body = (await res.json()) as { id?: string };
  return body.id ? { ok: true, refundId: body.id } : { ok: false, reason: "missing refund id" };
}
