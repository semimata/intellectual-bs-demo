// Filter bar for order search: status and date range.
// 注文検索の絞り込み（状態・期間）。
import { useState } from "react";
import type { OrderStatus } from "./orderSearch";

export type OrderFilterValue = { status?: OrderStatus; from?: string; to?: string };

const STATUSES: OrderStatus[] = ["pending", "paid", "shipped", "cancelled"];

export function OrderFilters({ onChange }: { onChange: (value: OrderFilterValue) => void }) {
  const [value, setValue] = useState<OrderFilterValue>({});
  const update = (patch: OrderFilterValue) => {
    const next = { ...value, ...patch };
    setValue(next);
    onChange(Object.fromEntries(Object.entries(next).filter(([, v]) => v)) as OrderFilterValue);
  };
  return (
    <fieldset className="order-filters">
      <legend>Filter</legend>
      <select value={value.status ?? ""} onChange={(e) => update({ status: (e.target.value || undefined) as OrderStatus | undefined })}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <input type="date" aria-label="From" value={value.from ?? ""} onChange={(e) => update({ from: e.target.value })} />
      <input type="date" aria-label="To" value={value.to ?? ""} min={value.from} onChange={(e) => update({ to: e.target.value })} />
    </fieldset>
  );
}
