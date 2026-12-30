-- Order search with keyset pagination. $4/$5 are the last row of the previous page (NULL for the first page).
-- キーセット方式のページ送り。
SELECT o.id, o.ordered_at, o.status, o.total_amount, c.name AS customer_name
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.customer_id = $1
  AND o.ordered_at >= $2
  AND ($3::text IS NULL OR o.status = $3)
  AND ($4::timestamptz IS NULL OR (o.ordered_at, o.id) < ($4, $5))
ORDER BY o.ordered_at DESC, o.id DESC
LIMIT $6;
