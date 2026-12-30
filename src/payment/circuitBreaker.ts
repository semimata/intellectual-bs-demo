// Circuit breaker for calls to the payment gateway.
// 決済サービスの呼び出しのサーキットブレーカー。
type State = "closed" | "open" | "half-open";

export class CircuitBreaker {
  private state: State = "closed";
  private failures = 0;
  private openedAt = 0;

  constructor(private readonly threshold = 5, private readonly coolDownMs = 30_000, private readonly now = () => Date.now()) {}

  async call<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "open") {
      if (this.now() - this.openedAt < this.coolDownMs) throw new Error("payment gateway circuit is open");
      this.state = "half-open";
    }
    try {
      const result = await fn();
      this.state = "closed";
      this.failures = 0;
      return result;
    } catch (e) {
      this.failures++;
      if (this.state === "half-open" || this.failures >= this.threshold) {
        this.state = "open";
        this.openedAt = this.now();
      }
      throw e;
    }
  }
}
