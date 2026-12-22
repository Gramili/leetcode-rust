-- Svaki kupac ostaje, i kad nema nijednu narudžbinu.
SELECT c.name AS Customers
FROM Customers AS c
LEFT JOIN Orders AS o
  ON o.customerId = c.id
-- NULL u ključu narudžbine znači da par nije nađen.
WHERE o.id IS NULL;
