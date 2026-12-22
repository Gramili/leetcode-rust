-- Svaka plata dobija razred u svom odeljenju; ostaju prva tri.
SELECT
  d.name AS Department,
  r.name AS Employee,
  r.salary AS Salary
FROM (
  SELECT name, salary, departmentId,
    -- Ista plata, isti razred; prva manja dobija tačno sledeći.
    DENSE_RANK() OVER (
      PARTITION BY departmentId  -- brojanje kreće iz početka
      ORDER BY salary DESC       -- najveća plata je prvi razred
    ) AS place
  FROM Employee
) AS r
JOIN Department AS d
  ON d.id = r.departmentId
-- Broje se razredi, pa ljudi može da prođe i više od tri.
WHERE r.place <= 3;
