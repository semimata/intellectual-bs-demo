-- Indexes for order search. Column order follows the most selective filter first.
-- 注文検索のインデックス。
CREATE INDEX IF NOT EXISTS orders_customer_ordered_at_idx
  ON orders (customer_id, ordered_at DESC);
