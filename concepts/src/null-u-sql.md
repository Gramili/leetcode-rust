---
title: NULL in SQL
serbian: NULL u SQL-u
summary: NULL znači „vrednost nije poznata“, pa poređenje sa njim nije ni tačno ni netačno, i red tada ćutke ispadne.
related: baze-podataka, spajanje-tabela, podupit, group-by-i-agregati, rangiranje
---
## Ideja

`NULL` nije nula, nije prazan tekst i nije vrednost. To je oznaka da vrednosti **nema** ili da je **ne znamo**. Grad osobe koja nema adresu nije prazan tekst; on prosto nije poznat.

Iz toga sledi sve ostalo. Ako ne znam koliko je Ana stara, na pitanje „da li je starija od 30“ ne mogu da odgovorim ni sa da ni sa ne. SQL zato ima i treći odgovor: **nepoznato**. U Rustu bi takva vrednost bila `Option`, a poređenje sa `None` bi opet dalo `None`.

## Tri odgovora

Poređenje u kom je bar jedna strana `NULL` daje nepoznato, i to za svaki znak: `=`, `<>`, `<`, `>`. Važi i za `NULL = NULL`: dve nepoznate vrednosti možda jesu iste, a možda i nisu.

| izraz | odgovor |
|---|---|
| `3 = 3` | tačno |
| `3 = NULL` | nepoznato |
| `NULL = NULL` | nepoznato |
| `NULL <> 3` | nepoznato |
| `NULL IS NULL` | tačno |
| `3 IS NOT NULL` | tačno |

Kad se uslovi spajaju, nepoznato se ponaša kao „čekam da čujem drugu stranu“. Ako druga strana sama rešava stvar, odgovor je poznat. Inače ostaje nepoznat.

| izraz | odgovor | zašto |
|---|---|---|
| nepoznato `AND` netačno | netačno | jedno netačno je dovoljno |
| nepoznato `AND` tačno | nepoznato | zavisi od prvog |
| nepoznato `OR` tačno | tačno | jedno tačno je dovoljno |
| `NOT` nepoznato | nepoznato | suprotno od nepoznatog nije poznato |

## Pravilo koje pravi nevolje

`WHERE` i `ON` propuštaju red samo kad je uslov **tačan**. Nepoznato nije tačno, pa takav red ispada, isto kao da je uslov netačan. Nema greške ni poruke.

```sql
CREATE TABLE Person (firstName TEXT, city TEXT);
INSERT INTO Person VALUES ('Ana', NULL), ('Bob', 'Nis'), ('Mila', 'Rim');

SELECT firstName FROM Person WHERE city = 'Nis';   -- Bob
SELECT firstName FROM Person WHERE city <> 'Nis';  -- Mila
-- Ana nije ni u jednom rezultatu, iako su uslovi „suprotni“.
SELECT firstName FROM Person
WHERE city <> 'Nis' OR city IS NULL;               -- Ana, Mila
```

Ovo je najvažnija posledica: uslov i njegova negacija **ne pokrivaju** sve redove. Između njih postoji pukotina, i u nju padaju svi redovi sa `NULL`.

## Odakle NULL dolazi

Ne mora da postoji ni u jednoj tabeli. Često ga napravi sam upit:

- **`LEFT JOIN`** upiše `NULL` u kolone desne tabele kad par ne postoji. Vidi [zadatak 175](problem:0175#spoj).
- **Agregat bez ijednog reda**: `MAX`, `MIN`, `SUM` i `AVG` nad praznim skupom su `NULL`. `COUNT` je izuzetak i daje 0. Na tome počiva izabrano rešenje [zadatka 176](problem:0176#max_ispod_max).
- **Podupit na mestu jedne vrednosti**, kad ne nađe nijedan red. Tako radi spoljni `SELECT` u [zadatku 177](problem:0177#preskoci).
- **`LAG` i `LEAD`** na ivici, gde prethodnog ili sledećeg reda nema.

## Prazan rezultat nije NULL

Upit uvek vraća tabelu. Tabela bez redova i tabela sa jednim redom u kom je `NULL` nisu isto:

```sql
CREATE TABLE Employee (id INTEGER, salary INTEGER);
INSERT INTO Employee VALUES (1, 300);

SELECT salary FROM Employee WHERE salary < 300;         -- 0 redova
SELECT MAX(salary) FROM Employee WHERE salary < 300;    -- 1 red: NULL
SELECT (SELECT salary FROM Employee WHERE salary < 300); -- 1 red: NULL
```

Zadaci 176 i 177 traže baš drugi oblik. Scena [Druga plata po visini nije drugi red](problem:0176#zadatak) pokazuje ta dva ishoda jedan pored drugog.

## Kako se radi sa njim

- **Provera:** `x IS NULL` i `x IS NOT NULL`. Nikad `x = NULL`, jer to nije tačno ni za jedan red.
- **Zamena:** `COALESCE(x, 0)` vraća prvu vrednost u spisku koja nije `NULL`.
- **Poređenje koje `NULL` smatra jednakim:** u MySQL-u `a <=> b`, u SQLite-u `a IS b`. Nije isto u svakoj bazi, pa se koristi retko.

## Zamke

- **Uslov u `WHERE` posle `LEFT JOIN`.** `WHERE a.state = 'Srbija'` izbacuje upravo redove koje je `LEFT` sačuvao. Uslov treba da stoji u `ON`. U sceni [LEFT JOIN](problem:0175#spoj) se vidi koji red tako nestane.
- **`NOT IN` sa spiskom u kom je `NULL`.** `3 NOT IN (1, NULL)` znači „3 nije 1 **i** 3 nije nepoznato“. Drugi deo je nepoznat, pa je ceo izraz nepoznat, i upit ne vraća **nijedan** red. Na to se nailazi u [zadatku 183](problem:0183#ne_u_listi); `NOT EXISTS` tu zamku nema, a `NOT IN` je se reši uslovom `WHERE kolona IS NOT NULL` u podupitu. Kad je kolona u podupitu ključ, kao `users_id` u [zadatku 262](problem:0262#spisak), `NULL` ne može da se pojavi i `NOT IN` je bezbedan.
- **Suprotno pitanje.** „Ko zarađuje više od šefa“ i `NOT` od istog uslova zajedno ne daju sve zaposlene: direktor, koji šefa nema, nije ni u jednom spisku. Vidi se u sceni [Podupit po redu](problem:0181#podupit).
- **Brojanje.** `COUNT(*)` broji redove, a `COUNT(city)` samo one u kojima je `city` poznat. Razlika između ta dva je broj redova sa `NULL`.
- **Računanje.** `5 + NULL` je `NULL`. Jedno nepoznato polje pokvari ceo zbir u izrazu `a + b`, dok ga agregat `SUM(a)` preskoči.
- **Uređivanje.** MySQL i SQLite `NULL` smatraju manjim od svake vrednosti, pa je kod `ORDER BY ... DESC` na kraju. Druge baze rade drugačije.
- **Grupisanje je izuzetak.** `GROUP BY`, `DISTINCT` i `UNION` dva `NULL` smatraju istim i stavljaju u jednu grupu, iako `=` to ne radi.

## Kada ga ne koristiti

`NULL` je dobar kad vrednost zaista može da nedostaje. Nije dobar kao oznaka za nešto poznato: „nema popusta“ je 0, a ne `NULL`. Kolona koja mora da ima vrednost treba to i da kaže, sa `NOT NULL`, pa cela pukotina iz ove priče u njoj ne postoji.
