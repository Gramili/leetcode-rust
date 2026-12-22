-- MAX od jednakih plata napravi jednu, a od nijedne NULL.
SELECT MAX(salary) AS SecondHighestSalary
FROM (
  -- Ista plata, isto mesto; sledeća plata, sledeće mesto.
  SELECT salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS place
  FROM Employee
) AS ranked
-- Mesto se računa posle WHERE, pa filter mora da bude spolja.
WHERE place = 2;
