-- Podupit ne pominje kupca, pa se spisak pravi samo jednom.
SELECT name AS Customers
FROM Customers
WHERE id NOT IN (
  SELECT customerId
  FROM Orders
  -- Samo jedan NULL u spisku i rezultat bi bio prazan.
  WHERE customerId IS NOT NULL
);
