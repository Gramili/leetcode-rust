-- Ovo je upit iz tela funkcije; :skip je N - 1, izračunato pre njega.
SELECT (
  SELECT DISTINCT salary   -- ista plata ostaje jednom
  FROM Employee
  ORDER BY salary DESC
  LIMIT 1 OFFSET :skip     -- preskoči veće plate, uzmi sledeću
) AS getNthHighestSalary;
-- Kad plata ponestane, zagrada nema red i njena vrednost je NULL.
