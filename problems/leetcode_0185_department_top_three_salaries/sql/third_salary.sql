-- Za svako odeljenje se nađe prag, pa se ljudi porede sa njim.
SELECT
  t.name AS Department,
  e.name AS Employee,
  e.salary AS Salary
FROM (
  SELECT d.id, d.name,
    -- Treća različita plata; NULL kad ih je manje od tri.
    (
      SELECT DISTINCT s.salary
      FROM Employee AS s
      WHERE s.departmentId = d.id
      ORDER BY s.salary DESC
      LIMIT 1 OFFSET 2
    ) AS third
  FROM Department AS d
) AS t
JOIN Employee AS e
  ON e.departmentId = t.id
-- Bez praga prolaze svi iz tog odeljenja.
WHERE t.third IS NULL
  OR e.salary >= t.third;
