// Locks an account after repeated failed logins.
// ログインの失敗が続いたらアカウントを一時的にロックする。
export type Counter = {
  incr: (key: string, ttlSeconds: number) => Promise<number>;
  ttl: (key: string) => Promise<number>;
  del: (key: string) => Promise<void>;
};

const WINDOW_SECONDS = 10 * 60;
const MAX_FAILURES = 5;
const LOCK_SECONDS = 15 * 60;

export async function isLocked(counter: Counter, email: string): Promise<boolean> {
  return (await counter.ttl(`lock:${email.toLowerCase()}`)) > 0;
}

export async function recordFailure(counter: Counter, email: string): Promise<void> {
  const key = email.toLowerCase();
  const failures = await counter.incr(`fail:${key}`, WINDOW_SECONDS);
  if (failures >= MAX_FAILURES) await counter.incr(`lock:${key}`, LOCK_SECONDS);
}

export async function recordSuccess(counter: Counter, email: string): Promise<void> {
  await counter.del(`fail:${email.toLowerCase()}`);
}
