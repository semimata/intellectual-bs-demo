-- Monthly sales for the admin dashboard (cancelled orders excluded). $1/$2: period.
-- 月別の売上（キャンセルを除く）。
SELECT date_trunc('month', o.ordered_at AT TIME ZONE 'Asia/Tokyo') AS month,
       count(*)                                         AS orders,
       sum(o.total_amount)                              AS sales,
       count(DISTINCT o.customer_id)                    AS customers
FROM orders o
WHERE o.ordered_at >= $1
  AND o.ordered_at <  $2
  AND o.status <> 'cancelled'
GROUP BY 1
ORDER BY 1;
