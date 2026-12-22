-- Prvo najveća plata svakog odeljenja, pa nazad po ljude.
SELECT
  d.name AS Department,
  e.name AS Employee,
  e.salary AS Salary
FROM (
  -- Jedan red po odeljenju: samo broj, bez ijednog imena.
  SELECT departmentId, MAX(salary) AS top
  FROM Employee
  GROUP BY departmentId
) AS best
-- Par mora da se složi i po odeljenju i po plati.
JOIN Employee AS e
  ON e.departmentId = best.departmentId
  AND e.salary = best.top
-- Tek na kraju broj odeljenja postaje ime.
JOIN Department AS d
  ON d.id = best.departmentId;
