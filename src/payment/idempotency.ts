// Idempotency key store for charges. A retried request with the same key returns the stored result.
// 決済の冪等性キーの保存。
import type { ChargeRequest, ChargeResult } from "./gateway";

export type IdempotencyStore = {
  get: (key: string) => Promise<{ requestHash: string; result: ChargeResult } | null>;
  put: (key: string, value: { requestHash: string; result: ChargeResult }, ttlSeconds: number) => Promise<void>;
};

const TTL_SECONDS = 24 * 60 * 60;

export class IdempotencyConflict extends Error {}

export async function chargeOnce(
  store: IdempotencyStore,
  key: string,
  req: ChargeRequest,
  run: (req: ChargeRequest) => Promise<ChargeResult>,
): Promise<ChargeResult> {
  const requestHash = JSON.stringify([req.orderId, req.amount, req.currency]);
  const stored = await store.get(key);
  if (stored) {
    if (stored.requestHash !== requestHash) throw new IdempotencyConflict(`key ${key} was used for another request`);
    return stored.result;
  }
  const result = await run(req);
  // Only final results are stored; retryable failures may be tried again with the same key.
  if (result.ok || !result.retryable) await store.put(key, { requestHash, result }, TTL_SECONDS);
  return result;
}
