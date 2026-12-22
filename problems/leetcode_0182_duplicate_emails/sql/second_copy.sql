-- Redovi iste adrese se numerišu: 1, 2, 3...
WITH numbered AS (
  SELECT
    email,
    ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS copy
  FROM Person
)
SELECT email AS Email
FROM numbered
-- Drugi primerak postoji samo kod ponovljenih, i to tačno jedan.
WHERE copy = 2;
