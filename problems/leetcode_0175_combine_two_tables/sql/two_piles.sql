-- Prva gomila: osobe koje imaju par.
SELECT p.firstName, p.lastName, a.city, a.state
FROM Person AS p
JOIN Address AS a ON a.personId = p.personId
-- ALL: samo nadoveži. Bez toga bi se jednaki redovi izbacili,
-- pa bi dve osobe istog imena bez adrese postale jedna.
UNION ALL
-- Druga gomila: osobe za koje par ne postoji.
SELECT q.firstName, q.lastName, NULL, NULL
FROM Person AS q
WHERE NOT EXISTS (
  SELECT 1 FROM Address AS b
  WHERE b.personId = q.personId
);
