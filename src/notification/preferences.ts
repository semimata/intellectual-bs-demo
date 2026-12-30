// Notification preferences. Saving is debounced so that quick toggles send one request.
// 通知の受け取り設定（保存はまとめて行う）。
export type Preferences = { orderConfirmed: boolean; shipped: boolean; campaign: boolean };

export const DEFAULT_PREFERENCES: Preferences = { orderConfirmed: true, shipped: true, campaign: false };

export function debounceSave(save: (p: Preferences) => Promise<void>, waitMs = 800) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest: Preferences | undefined;
  return (p: Preferences) => {
    latest = p;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (latest) void save(latest).catch((e) => console.error("failed to save preferences", e));
    }, waitMs);
  };
}
