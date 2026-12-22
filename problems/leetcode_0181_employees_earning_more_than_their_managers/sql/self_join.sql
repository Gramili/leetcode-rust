-- Ista tabela dvaput: e je zaposleni, a m njegov šef.
SELECT e.name AS Employee
FROM Employee AS e
-- Ko nema šefa ne nalazi par, pa ne ulazi u poređenje.
JOIN Employee AS m
  ON m.id = e.managerId
-- U spojenom redu su obe plate, pa je ovo običan uslov.
WHERE e.salary > m.salary;
