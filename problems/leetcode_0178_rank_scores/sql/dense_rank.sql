-- Gusti rang jednim prolazom kroz ocene uređene od najveće.
SELECT
  score,
  -- Iste ocene dobijaju isti broj, a sledeća manja tačno za jedan veći.
  DENSE_RANK() OVER (ORDER BY score DESC) AS `rank`
FROM Scores
-- OVER uređuje samo računanje; redosled izlaza mora posebno da se traži.
ORDER BY score DESC;
