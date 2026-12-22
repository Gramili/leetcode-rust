DELETE FROM Person
WHERE id IN (
  SELECT id
  FROM (
    -- p2 je višak čim postoji p1: ista adresa, a manji id.
    SELECT DISTINCT p2.id
    FROM Person AS p1
    JOIN Person AS p2
      ON p2.email = p1.email
      AND p2.id > p1.id
  ) AS extra
);
