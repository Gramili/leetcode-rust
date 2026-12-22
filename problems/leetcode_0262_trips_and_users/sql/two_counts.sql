-- Dva zasebna brojanja, sve i otkazane, pa spajanje po danu.
WITH valid AS (
  SELECT t.request_at, t.status
  FROM Trips AS t
  JOIN Users AS c ON c.users_id = t.client_id
  JOIN Users AS d ON d.users_id = t.driver_id
  WHERE c.banned = 'No' AND d.banned = 'No'
    AND t.request_at BETWEEN '2013-10-01' AND '2013-10-03'
),
totals AS (
  SELECT request_at, COUNT(*) AS n FROM valid GROUP BY request_at
),
cancelled AS (
  SELECT request_at, COUNT(*) AS n FROM valid
  WHERE status <> 'completed'
  GROUP BY request_at
)
SELECT
  a.request_at AS Day,
  -- Dan bez otkazanih nema par, i njegov broj je NULL umesto 0.
  ROUND(1.0 * COALESCE(x.n, 0) / a.n, 2) AS `Cancellation Rate`
FROM totals AS a
LEFT JOIN cancelled AS x ON x.request_at = a.request_at;
