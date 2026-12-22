-- Plata je na mestu N kad je iznad nje tačno N - 1 različitih.
SELECT MAX(e.salary) AS getNthHighestSalary
FROM Employee AS e
WHERE (
  -- Za svaki red e: koliko RAZLIČITIH plata je veće od njegove?
  SELECT COUNT(DISTINCT d.salary)
  FROM Employee AS d
  WHERE d.salary > e.salary
) = :n - 1;
