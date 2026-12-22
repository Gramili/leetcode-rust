-- Tri iste adrese daju tri para, a adresu treba navesti jednom.
SELECT DISTINCT p1.email AS Email
FROM Person AS p1
JOIN Person AS p2
  ON p2.email = p1.email
  -- Bez ovoga bi svaki red našao samog sebe.
  AND p1.id < p2.id;
