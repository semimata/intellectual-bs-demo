// Notification queue. Messages are sent asynchronously by a worker, in batches.
// 通知のキュー（ワーカーがまとめて非同期に送る）。
export type Notification = { userId: string; template: string; params: Record<string, string> };

export const BATCH_SIZE = 50;
export const SEND_INTERVAL_MS = 1000;

export class NotificationQueue {
  private items: Notification[] = [];

  enqueue(n: Notification): void {
    this.items.push(n);
  }

  takeBatch(): Notification[] {
    return this.items.splice(0, BATCH_SIZE);
  }
}
