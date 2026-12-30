// Exponential backoff with full jitter, so that retries after an outage do not all fire at once.
// 再試行の待ち時間（指数バックオフ＋ゆらぎ）。
export function backoffWithJitter(attempt: number, baseMs = 1_000, capMs = 5 * 60_000, random = Math.random): number {
  const ceiling = Math.min(capMs, baseMs * 2 ** attempt);
  return Math.floor(random() * ceiling);
}
