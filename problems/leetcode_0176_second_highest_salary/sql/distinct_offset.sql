-- Spoljni SELECT nema FROM, pa uvek vraća tačno jedan red.
SELECT (
  SELECT DISTINCT salary  -- ista plata ostaje jednom
  FROM Employee
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1        -- preskoči najveću, uzmi sledeću
) AS SecondHighestSalary;
-- Kad unutrašnji upit ne vrati red, vrednost zagrade je NULL.
