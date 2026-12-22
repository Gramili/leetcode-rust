-- Svaka vožnja se upari sa klijentom i sa vozačem, pa se uzme prosek.
SELECT
  t.request_at AS Day,
  -- Prosek nula i jedinica je udeo jedinica.
  ROUND(AVG(CASE WHEN t.status = 'completed' THEN 0 ELSE 1 END), 2)
    AS `Cancellation Rate`
FROM Trips AS t
-- Ista tabela dvaput: jednom u ulozi klijenta, jednom vozača.
JOIN Users AS c
  ON c.users_id = t.client_id AND c.banned = 'No'
JOIN Users AS d
  ON d.users_id = t.driver_id AND d.banned = 'No'
WHERE t.request_at BETWEEN '2013-10-01' AND '2013-10-03'
-- Dan bez ijednog preostalog reda nema grupu, pa ga nema ni ovde.
GROUP BY t.request_at;
