-- Svaki neprekidan niz istih brojeva (ostrvo) postaje jedna grupa.
WITH numbered AS (
  SELECT
    num,
    -- Koji je ovo red po redu, gledano kroz celu tabelu.
    ROW_NUMBER() OVER (ORDER BY id) AS place,
    -- Koji put se pojavljuje baš ovaj broj.
    ROW_NUMBER() OVER (PARTITION BY num ORDER BY id) AS nth
  FROM Logs
)
-- Isti broj može da ima dva dugačka niza, a navodi se jednom.
SELECT DISTINCT num AS ConsecutiveNums
FROM numbered
-- Razlika je ista dok niz traje, ali samo zajedno sa num određuje niz.
GROUP BY num, place - nth
HAVING COUNT(*) >= 3;
