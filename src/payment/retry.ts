// Retries a charge with exponential backoff. The same idempotency key is reused on every attempt.
// 決済の再試行（指数バックオフ）。
import { charge, MAX_RETRIES, type ChargeRequest, type ChargeResult } from "./gateway";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function chargeWithRetry(baseUrl: string, apiKey: string, req: ChargeRequest): Promise<ChargeResult> {
  let last: ChargeResult = { ok: false, retryable: true, reason: "not attempted" };
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    last = await charge(baseUrl, apiKey, req);
    if (last.ok || !last.retryable) return last;
    await sleep(200 * 2 ** attempt);
  }
  return last;
}
