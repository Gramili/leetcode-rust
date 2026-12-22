-- Napravi se spisak blokiranih, pa se odbace vožnje koje ga pominju.
SELECT
  request_at AS Day,
  -- Bez 1.0 bi neke baze delile cele brojeve, i odbacile decimale.
  ROUND(
    1.0 * SUM(CASE WHEN status = 'completed' THEN 0 ELSE 1 END)
      / COUNT(*), 2) AS `Cancellation Rate`
FROM Trips
WHERE request_at BETWEEN '2013-10-01' AND '2013-10-03'
  -- Dva uslova, jer dva učesnika: nijedan ne sme da bude na spisku.
  AND client_id NOT IN (
    SELECT users_id FROM Users WHERE banned = 'Yes'
  )
  AND driver_id NOT IN (
    SELECT users_id FROM Users WHERE banned = 'Yes'
  )
GROUP BY request_at;
