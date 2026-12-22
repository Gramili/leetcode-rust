DELETE FROM Person
WHERE id IN (
  SELECT id
  FROM (
    -- Primerci iste adrese dobijaju brojeve 1, 2, 3... po id-u.
    SELECT
      id,
      ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS copy
    FROM Person
  ) AS numbered
  WHERE copy > 1   -- prvi ostaje, svi posle njega su višak
);
