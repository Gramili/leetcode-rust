-- Tri kopije tabele: red, red sa sledećim id-om i red sa id-om posle njega.
SELECT DISTINCT a.num AS ConsecutiveNums
FROM Logs AS a
-- Traži se tačno sledeća vrednost id-a, a ne sledeći red u tabeli.
JOIN Logs AS b
  ON b.id = a.id + 1
  AND b.num = a.num
JOIN Logs AS c
  ON c.id = a.id + 2
  AND c.num = a.num;
