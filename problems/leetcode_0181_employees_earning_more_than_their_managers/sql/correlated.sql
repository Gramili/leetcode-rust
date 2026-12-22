-- Čita se jedna kopija tabele, po jedan red za svakog zaposlenog.
SELECT e.name AS Employee
FROM Employee AS e
WHERE e.salary > (
  -- Plata šefa baš ovog zaposlenog. Bez šefa je NULL,
  -- a poređenje sa NULL nije tačno, pa red ne prolazi.
  SELECT m.salary
  FROM Employee AS m
  WHERE m.id = e.managerId
);
