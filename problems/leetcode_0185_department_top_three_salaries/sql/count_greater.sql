-- Ostaje onaj iznad koga su manje od tri različite plate.
SELECT
  d.name AS Department,
  e.name AS Employee,
  e.salary AS Salary
FROM Employee AS e
JOIN Department AS d
  ON d.id = e.departmentId
WHERE (
  -- Plate, a ne kolege: dvoje sa istom platom broje se jednom.
  SELECT COUNT(DISTINCT c.salary)
  FROM Employee AS c
  WHERE c.departmentId = e.departmentId  -- samo svoje odeljenje
    AND c.salary > e.salary              -- strogo veća plata
) < 3;
