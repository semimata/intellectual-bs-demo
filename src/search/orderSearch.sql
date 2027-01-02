-- Order search query used by the order history page.
-- 注文履歴の検索で使うクエリ。
SELECT o.id,
       o.ordered_at,
       o.status,
       o.total_amount,
       c.name AS customer_name
FROM   orders o
JOIN   customers c ON c.id = o.customer_id
WHERE  o.customer_id = $1
  AND  o.ordered_at >= $2
  AND  ($3::text IS NULL OR o.status = $3)
ORDER  BY o.ordered_at DESC
LIMIT  $4 OFFSET $5;
-- T36: preview の確認用のコメント2
