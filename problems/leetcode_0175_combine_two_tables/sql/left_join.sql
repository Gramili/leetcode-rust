-- Person je levo, jer se traži svaka osoba.
SELECT p.firstName, p.lastName, a.city, a.state
FROM Person AS p
-- LEFT: osoba bez para ostaje, a city i state su tada NULL.
LEFT JOIN Address AS a
  ON a.personId = p.personId;
-- Uslov o tabeli Address ide gore, uz spoj. U WHERE bi obrisao
-- baš redove koje je LEFT sačuvao.
