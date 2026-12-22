-- Druga najveća je najveća među onima koje su ispod najveće.
SELECT MAX(salary) AS SecondHighestSalary
FROM Employee
-- Strogo manje: otpadaju SVI koji imaju najveću platu.
WHERE salary < (SELECT MAX(salary) FROM Employee);
-- Ako ispod najveće nema nikog, spoljni MAX nema šta da gleda,
-- ali svejedno vrati jedan red, i u njemu NULL.
