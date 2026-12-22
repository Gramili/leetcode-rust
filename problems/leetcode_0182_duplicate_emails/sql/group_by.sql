-- Svi redovi sa istom adresom postaju jedna grupa.
SELECT email AS Email
FROM Person
GROUP BY email
-- Uslov je o celoj grupi, a ne o redu, pa ne može u WHERE.
HAVING COUNT(*) > 1;
