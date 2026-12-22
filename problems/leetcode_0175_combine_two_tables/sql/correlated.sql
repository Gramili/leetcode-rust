-- Čita se samo Person, pa je broj redova odmah tačan.
-- Podupit popunjava jedno polje; kad ne nađe red, polje je NULL.
-- Radi samo dok osoba ima najviše jednu adresu.
SELECT p.firstName, p.lastName,
  (SELECT a.city FROM Address AS a
   WHERE a.personId = p.personId) AS city,
  -- Ista pretraga još jednom, jer podupit vraća samo jednu kolonu.
  (SELECT b.state FROM Address AS b
   WHERE b.personId = p.personId) AS state
FROM Person AS p;
