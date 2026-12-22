-- Svaki red dobija uz sebe brojeve iz dva reda koja slede po id-u.
WITH neighbours AS (
  SELECT
    num,
    LEAD(num, 1) OVER (ORDER BY id) AS next1,
    LEAD(num, 2) OVER (ORDER BY id) AS next2
  FROM Logs
)
-- Niz duži od tri ima više ovakvih redova, a broj treba navesti jednom.
SELECT DISTINCT num AS ConsecutiveNums
FROM neighbours
-- Kad sledećeg reda nema, next je NULL i poređenje ne prolazi.
WHERE num = next1
  AND num = next2;
