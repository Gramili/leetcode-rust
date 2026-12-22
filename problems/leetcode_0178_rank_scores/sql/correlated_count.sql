-- Rang po definiciji: koliko različitih ocena nije manje od ove.
SELECT
  s.score,
  -- Podupit pominje red s iz spoljnog upita, pa se računa za svaki red.
  (
    SELECT COUNT(DISTINCT t.score)
    FROM Scores AS t
    WHERE t.score >= s.score
  ) AS `rank`
FROM Scores AS s
ORDER BY s.score DESC;
