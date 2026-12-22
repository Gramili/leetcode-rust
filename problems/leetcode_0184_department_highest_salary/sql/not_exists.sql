-- Najveću platu prima onaj od koga niko u odeljenju nema veću.
SELECT
  d.name AS Department,
  e.name AS Employee,
  e.salary AS Salary
FROM Employee AS e
JOIN Department AS d
  ON d.id = e.departmentId
WHERE NOT EXISTS (
  -- Pita se samo da li takav kolega postoji, ne i ko je.
  SELECT 1
  FROM Employee AS c
  WHERE c.departmentId = e.departmentId  -- samo svoje odeljenje
    AND c.salary > e.salary              -- strogo veća plata
);
