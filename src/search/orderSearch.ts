// Order search service. Builds the query parameters and maps rows to view models.
// 注文検索のサービス。
import type { Db } from "../db";

export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export type OrderSearchQuery = {
  customerId: string;
  since: Date;
  status?: OrderStatus;
  page: number;
  pageSize: number;
};

export type OrderSummary = {
  id: string;
  orderedAt: Date;
  status: OrderStatus;
  totalAmount: number;
  customerName: string;
};

export async function searchOrders(db: Db, q: OrderSearchQuery): Promise<OrderSummary[]> {
  const offset = (q.page - 1) * q.pageSize;
  const rows = await db.query("search/orderSearch.sql", [q.customerId, q.since, q.status ?? null, q.pageSize, offset]);
  return rows.map((r) => ({
    id: String(r.id),
    orderedAt: new Date(String(r.ordered_at)),
    status: r.status as OrderStatus,
    totalAmount: Number(r.total_amount),
    customerName: String(r.customer_name),
  }));
}
