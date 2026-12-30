// Search form on the order history page.
// 注文履歴の検索フォーム。
import { useState } from "react";
import type { OrderStatus } from "./orderSearch";

type Props = { onSearch: (status: OrderStatus | undefined) => void };

export function OrderSearchForm({ onSearch }: Props) {
  const [status, setStatus] = useState<OrderStatus | "">("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(status || undefined);
      }}
    >
      <label htmlFor="status">Status</label>
      <select id="status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus | "")}>
        <option value="">All</option>
        <option value="pending">Pending</option>
        <option value="paid">Paid</option>
        <option value="shipped">Shipped</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
}
