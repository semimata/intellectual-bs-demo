-- Speeds up order search by customer and period (searchOrders).
-- 顧客と期間での注文検索を速くする複合インデックス。
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_customer_ordered_at
  ON orders (customer_id, ordered_at DESC)
  INCLUDE (status, total_amount);

-- The old single-column index is now covered by the composite one.
DROP INDEX CONCURRENTLY IF EXISTS idx_orders_customer_id;
