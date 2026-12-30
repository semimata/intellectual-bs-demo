// Settings form for notification preferences.
// 通知の受け取り設定の画面。
import { useMemo, useState } from "react";
import { DEFAULT_PREFERENCES, debounceSave, type Preferences } from "./preferences";

const LABELS: Record<keyof Preferences, string> = {
  orderConfirmed: "Order confirmed",
  shipped: "Order shipped",
  campaign: "Campaigns and offers",
};

export function NotificationSettings({ initial, save }: { initial?: Preferences; save: (p: Preferences) => Promise<void> }) {
  const [prefs, setPrefs] = useState<Preferences>(initial ?? DEFAULT_PREFERENCES);
  const queueSave = useMemo(() => debounceSave(save), [save]);
  const toggle = (key: keyof Preferences) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    queueSave(next);
  };
  return (
    <form className="notification-settings" onSubmit={(e) => e.preventDefault()}>
      {(Object.keys(LABELS) as (keyof Preferences)[]).map((key) => (
        <label key={key}>
          <input type="checkbox" checked={prefs[key]} onChange={() => toggle(key)} /> {LABELS[key]}
        </label>
      ))}
    </form>
  );
}
