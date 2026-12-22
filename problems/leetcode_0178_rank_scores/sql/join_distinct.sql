-- Svaki red se uparuje sa različitim ocenama koje nisu manje od njegove.
SELECT
  s.score,
  -- Broj parova jednog reda je njegov rang.
  COUNT(*) AS `rank`
FROM Scores AS s
JOIN (
  -- Svaka ocena samo jednom, inače bi se izjednačene brojale više puta.
  SELECT DISTINCT score
  FROM Scores
) AS t
  ON t.score >= s.score
-- Uz ocenu ide i id: bez njega bi se izjednačeni redovi spojili u jedan.
GROUP BY s.id, s.score
ORDER BY s.score DESC;
