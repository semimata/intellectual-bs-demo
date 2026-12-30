// Groups order-shipped events per customer and flushes them every 10 minutes.
// 発送の通知を顧客ごとにまとめる。
export type ShippedEvent = { customerId: string; orderId: string; shippedAt: Date };

export class ShippedBatcher {
  private pending = new Map<string, ShippedEvent[]>();

  constructor(private readonly send: (customerId: string, events: ShippedEvent[]) => Promise<void>) {}

  add(event: ShippedEvent): void {
    const list = this.pending.get(event.customerId) ?? [];
    list.push(event);
    this.pending.set(event.customerId, list);
  }

  async flush(): Promise<number> {
    const batches = [...this.pending.entries()];
    this.pending.clear();
    const results = await Promise.allSettled(batches.map(([customerId, events]) => this.send(customerId, events)));
    // Put failed batches back so that they are sent with the next flush.
    results.forEach((r, i) => {
      if (r.status === "rejected") for (const e of batches[i][1]) this.add(e);
    });
    return results.filter((r) => r.status === "fulfilled").length;
  }
}
