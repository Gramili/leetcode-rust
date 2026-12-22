---
title: Conditional aggregation
serbian: Uslovni agregat (CASE WHEN)
summary: Uslov se stavi u sam agregat, pa jedan prolaz kroz grupu daje više brojeva: sve, samo neke, i njihov udeo.
related: group-by-i-agregati, null-u-sql, podupit, spajanje-tabela, baze-podataka, prozorska-funkcija, prebrojavanje
---
## Čemu služi

`WHERE` bira redove za **ceo** upit. Često, međutim, jedan izveštaj traži nekoliko brojeva, i svaki po svom uslovu: koliko je bilo porudžbina, koliko ih je otkazano, koliko novca su donele plaćene, koliki je udeo otkazanih. Jedan `WHERE` to ne može, jer bi uslov za otkazane izbacio sve ostale.

Rešenje je da svi redovi ostanu u grupi, a da uslov odluči **koliko koji vredi**. Red koji se broji vredi 1, a ostali 0. Zbir tih brojeva je onda broj redova koji ispunjavaju uslov.

Svi primeri rade nad ovom tabelom:

```sql
CREATE TABLE Orders (day TEXT, status TEXT, amount INTEGER);
INSERT INTO Orders VALUES
  ('pon', 'paid', 30), ('pon', 'cancelled', 50), ('pon', 'paid', 20),
  ('uto', 'paid', 40), ('uto', 'paid', 10);
```

```sql
SELECT day,
  COUNT(*) AS sve,
  SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS otkazane,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS placeno
FROM Orders
GROUP BY day
ORDER BY day;
-- pon 3 1 50
-- uto 2 0 50
```

Sva tri broja nastaju u istom prolazu, iz istih redova.

## CASE WHEN

`CASE` je izraz, kao `match` ili `if` koji vraća vrednost. Uslovi se čitaju redom, i važi prvi koji je tačan:

```sql
SELECT amount,
  CASE
    WHEN amount >= 40 THEN 'velika'
    WHEN amount >= 20 THEN 'srednja'
    ELSE 'mala'
  END AS velicina
FROM Orders
WHERE day = 'uto'
ORDER BY amount DESC;
-- 40 velika
-- 10 mala
```

- Kad nijedan uslov nije tačan, a nema `ELSE`, rezultat je [NULL](pojam:null-u-sql).
- Uslov koji je *nepoznat*, na primer `status = 'paid'` kad je status `NULL`, nije tačan, pa se ide dalje.
- Sme da stoji svuda gde sme vrednost: u `SELECT`, u agregatu, u `ORDER BY`, pa i u `GROUP BY`, kad se grupiše po izračunatom razredu.

## Udeo je prosek nula i jedinica

Zbir nula i jedinica, podeljen brojem redova, jeste udeo jedinica. A zbir podeljen brojem je prosek. Zato udeo ne mora ručno da se deli:

```niz
status         | paid (cancelled) paid
koliko vredi   | 0 [1] 0
zbir i broj    | {1}:zbir 3:redova
```

```sql
SELECT day,
  ROUND(AVG(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END), 2) AS udeo
FROM Orders
GROUP BY day
ORDER BY day;
-- pon 0.33
-- uto 0.0
```

Prednost nije samo u dužini. `AVG` uvek deli brojem redova iz iste grupe, pa brojilac i imenilac ne mogu da se raziđu. Ovo je izabrano rešenje [zadatka 262](problem:0262#dva_spajanja).

## ELSE 0 ili bez ELSE

Agregati preskaču `NULL`. Zato izostavljen `ELSE` kod nekih agregata ne smeta, a kod drugih menja smisao:

| izraz | ocena | šta se dobije |
|---|---|---|
| `COUNT(CASE WHEN u THEN 1 END)` | ispravno | broj redova sa uslovom |
| `COUNT(CASE WHEN u THEN 1 ELSE 0 END)` | **pogrešno** | broj svih redova, jer `COUNT` broji i nule |
| `SUM(CASE WHEN u THEN 1 END)` | skoro ispravno | `NULL` umesto 0 kad takvih nema |
| `AVG(CASE WHEN u THEN 1 END)` | **pogrešno za udeo** | 1 ili `NULL`, jer prosek vidi samo jedinice |
| `AVG(CASE WHEN u THEN amount END)` | ispravno | prosek samo onih sa uslovom |

Pravilo: `COUNT` broji ono što **nije** `NULL`, pa `ELSE` ne sme. `SUM` i `AVG` za udeo hoće nulu, pa `ELSE 0` mora. Poslednji red tabele je namerno bez `ELSE`: nula bi pokvarila prosek iznosa.

```sql
SELECT day,
  COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS broj,
  SUM(CASE WHEN status = 'cancelled' THEN 1 END) AS zbir,
  AVG(CASE WHEN status = 'cancelled' THEN 1 END) AS prosek
FROM Orders
GROUP BY day
ORDER BY day;
-- pon 1 1 1.0
-- uto 0 NULL NULL
```

## Kraći oblici

- MySQL i SQLite: poređenje je broj 0 ili 1, pa može `SUM(status = 'cancelled')` i `AVG(status = 'cancelled')`. Razlika postoji kad je `status` nepoznat: poređenje je tada `NULL`, pa ga `AVG` izostavi i iz imenioca, dok `CASE ... ELSE 0` takav red broji kao nulu.
- PostgreSQL i SQLite od verzije 3.30: `COUNT(*) FILTER (WHERE status = 'cancelled')`. Kaže tačno ono što se misli. MySQL to nema.
- MySQL: `IF(uslov, 1, 0)` je isto što i `CASE` sa jednim uslovom.

`CASE` radi svuda, i zato je ovde podrazumevan.

## Deljenje celih brojeva

Ko ipak deli ručno, treba da zna šta njegova baza radi sa dva cela broja:

| baza | `1 / 3` |
|---|---|
| SQLite, PostgreSQL, SQL Server | `0` |
| MySQL, MariaDB | `0.3333` |

U prvima bi `SUM(...) / COUNT(*)` za svaki udeo manji od jedan dalo nulu, bez poruke. Zato se jedna strana **pre** deljenja pretvori u decimalni broj: `1.0 * SUM(...) / COUNT(*)`. U sceni [Spisak blokiranih](problem:0262#spisak) se vidi na kom mestu to stoji. SQLite i MariaDB su ovde provereni, a za ostale to kaže njihova dokumentacija.

## Uslov u WHERE, u CASE ili u oba

Pitanje je na koliko brojeva uslov utiče:

- na **sve** u izveštaju (period, samo naši korisnici, bez probnih naloga): `WHERE`. Redovi otpadaju pre grupisanja, pa je i posla manje.
- na **jedan** od njih (otkazane, plaćene, sa popustom): `CASE` unutar agregata.

U zadatku 262 blokirani korisnici menjaju i brojilac i imenilac, pa idu u izbor redova. Status menja samo brojilac, pa ide u `CASE`. Kad se te dve stvari zamene, upit radi, a broj je pogrešan.

## Redovi u kolone

Isti postupak pravi i široku tabelu, sa jednom kolonom za svaku vrednost. To se zove obrtanje tabele (pivot):

```sql
SELECT status,
  SUM(CASE WHEN day = 'pon' THEN amount ELSE 0 END) AS pon,
  SUM(CASE WHEN day = 'uto' THEN amount ELSE 0 END) AS uto
FROM Orders
GROUP BY status
ORDER BY status;
-- cancelled 50 0
-- paid 50 50
```

Vrednosti moraju da se znaju unapred, jer upit mora da navede svaku kolonu.

## Kada ne pomaže

- **Uslov ostavlja vrlo malo redova, a drugi broj nije potreban.** Tada je `WHERE` bolji: može da iskoristi indeks, a `CASE` mora da pročita sve.
- **Brojevi dolaze iz različitih tabela.** Tada se svaki izračuna posebno, pa se spoje po ključu. Tako radi scena [Dva brojanja](problem:0262#dva_brojanja), i tu dan bez otkazanih mora da se sačuva sa `LEFT JOIN` i `COALESCE`.
- **Grupa bez ijednog reda** ne nastaje ni ovde. Dan bez porudžbina se ne pojavljuje sa nulom, nego ga nema. Vidi [GROUP BY i agregati](pojam:group-by-i-agregati).
