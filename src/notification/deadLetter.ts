// Dead-letter handling for notifications that keep failing.
// 失敗し続ける通知をデッドレターキューに移す。
export type Job = { id: string; kind: string; payload: unknown; attempts: number };
export type Queues = {
  retry: (job: Job, delaySeconds: number) => Promise<void>;
  deadLetter: (job: Job, reason: string) => Promise<void>;
};

export const MAX_ATTEMPTS = 5;

export async function handleFailure(queues: Queues, job: Job, error: unknown): Promise<"retried" | "dead-lettered"> {
  const attempts = job.attempts + 1;
  const reason = error instanceof Error ? error.message : String(error);
  if (attempts >= MAX_ATTEMPTS) {
    await queues.deadLetter({ ...job, attempts }, reason);
    return "dead-lettered";
  }
  await queues.retry({ ...job, attempts }, 30 * 2 ** (attempts - 1));
  return "retried";
}
