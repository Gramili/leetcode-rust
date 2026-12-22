-- Svako dobija mesto u svom odeljenju; ostaju oni na prvom.
SELECT
  d.name AS Department,
  r.name AS Employee,
  r.salary AS Salary
FROM (
  SELECT name, salary, departmentId,
    -- Jednake plate dele mesto, pa prvih može da bude više.
    RANK() OVER (
      PARTITION BY departmentId  -- brojanje kreće iz početka
      ORDER BY salary DESC       -- najveća plata je prva
    ) AS place
  FROM Employee
) AS r
JOIN Department AS d
  ON d.id = r.departmentId
-- Mesto postoji tek posle prozora, zato uslov stoji spolja.
WHERE r.place = 1;
