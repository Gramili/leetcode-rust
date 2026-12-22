-- MAX od jednakih plata napravi jednu, a od nijedne NULL.
SELECT MAX(salary) AS getNthHighestSalary
FROM (
  -- Svaki red dobija broj svoje stepenice, odozgo.
  SELECT salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS place
  FROM Employee
) AS ranked
WHERE place = :n;
