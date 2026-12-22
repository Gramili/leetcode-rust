---
title: Subquery
serbian: Podupit
summary: SELECT u zagradi unutar drugog upita; daje jednu vrednost, spisak ili tabelu, a korelisan se računa za svaki red.
related: spajanje-tabela, baze-podataka, relaciona-tabela, null-u-sql, rangiranje, group-by-i-agregati
---
## Ideja

Rezultat upita je tabela, a tabela može da posluži kao ulaz drugom upitu. Podupit je `SELECT` u zagradi, upotrebljen na mestu gde se očekuje vrednost, spisak ili tabela.

Njime se pitanje rastavlja na dva. „Ko prima više od proseka?“ ne može u jednom koraku, jer prosek mora da bude poznat pre nego što se redovi uporede. Podupit izračuna prosek, a spoljni upit ga koristi kao da je broj.

## Gde sme da stoji

Mesto određuje koliko redova podupit sme da vrati:

| mesto | šta se očekuje | primer |
|---|---|---|
| umesto jedne vrednosti | najviše jedan red, jedna kolona | `salary > (SELECT AVG(salary) ...)` |
| iza `IN` | jedna kolona, koliko god redova | `id IN (SELECT customerId ...)` |
| iza `EXISTS` | bilo šta; gleda se samo ima li redova | `EXISTS (SELECT 1 ...)` |
| u `FROM` | cela tabela, sa imenom | `FROM (SELECT ...) AS ranked` |

```sql
CREATE TABLE Employee (id INTEGER, salary INTEGER);
INSERT INTO Employee VALUES (1, 300), (2, 200), (3, 300), (4, 100);

SELECT id FROM Employee
WHERE salary > (SELECT AVG(salary) FROM Employee);   -- 1, 3
```

## Podupit kao jedna vrednost

Na mestu jedne vrednosti moguća su tri ishoda, i treba znati sva tri:

- **jedan red:** to je vrednost;
- **nijedan red:** vrednost je [NULL](pojam:null-u-sql);
- **više redova:** MySQL prekida upit greškom 1242, „Subquery returns more than 1 row“. SQLite uzme prvi i ništa ne kaže.

Drugi ishod ume da bude koristan. U [zadatku 176](problem:0176#preskoci_jednu) se od „nema drugog reda“ pravi traženi `NULL` baš tako što se upit stavi u zagradu iza spoljnog `SELECT`. Treći ishod je opasan, jer zavisi od podataka, a ne od upita.

Agregat bez `GROUP BY`, na primer `(SELECT MAX(...) ...)`, uvek vraća tačno jedan red, pa je na tom mestu bezbedan.

## Nezavisan i korelisan

**Nezavisan** podupit ne pominje spoljni upit. Može da se pusti i sam, ima jednu vrednost, i baza ga izračuna jednom. Takav je `(SELECT MAX(salary) FROM Employee)` u sceni [MAX ispod MAX](problem:0176#max_ispod_max).

**Korelisan** pominje kolonu spoljnog reda. Sam ne može da se pusti, jer bez tog reda nema smisla. Njegova vrednost je drugačija za svaki red:

```sql
CREATE TABLE Employee (id INTEGER, salary INTEGER);
INSERT INTO Employee VALUES (1, 300), (2, 200), (3, 300), (4, 100);

SELECT e.id, (SELECT COUNT(DISTINCT d.salary)
              FROM Employee AS d
              WHERE d.salary > e.salary) AS above
FROM Employee AS e
ORDER BY e.id;                        -- 1 0, 2 1, 3 0, 4 2
```

Čita se kao petlja: za svaki red `e`, prođi kroz `d` i prebroj. Ovaj upit, red po red, prikazuje scena [Prebroj veće](problem:0177#veca_od_nje).

## Koliko košta

Nezavisan podupit se računa jednom, pa dodaje samo svoju cenu. Korelisan koji zavisi od **odeljenja**, a ne od zaposlenog, dovoljno je izračunati jednom po odeljenju; kako to izgleda, i kad baza ipak računa više puta, pokazuje scena [Prag po odeljenju](problem:0185#prag).

Korelisan se, u najgorem slučaju, računa za svaki spoljni red. Bez indeksa to je čitanje cele tabele n puta, O(n · m). Sa indeksom na koloni iz uslova svako računanje je kratka pretraga, i razlika prema spajanju se uglavnom izgubi. Neke baze korelisan podupit same pretvore u spoj, ali na to ne treba računati; pogledaj plan.

Primer sa brojkama je u [zadatku 175](problem:0175#podupit): dva podupita po osobi su bez indeksa dva čitanja tabele adresa po osobi.

## Podupit u FROM

Izvedena tabela služi kad nešto mora da se izračuna pre filtriranja. `WHERE` se izvršava pre [prozorskih funkcija](pojam:prozorska-funkcija), pa se mesto prvo izračuna unutra, a filtrira spolja, kao u sceni [Stepenice](problem:0177#stepenice).

Isto može da se napiše ispred upita, sa `WITH ranked AS (...)`. Značenje je isto, a kod više koraka se lakše čita, jer ide odozgo nadole. MySQL to ima od verzije 8.

## Podupit ili spajanje

- Trebaju ti **kolone** iz druge tabele: [spajanje](pojam:spajanje-tabela). Podupit vraća samo jednu, pa bi za svaku bio potreban novi.
- Treba ti **jedna vrednost** po redu, naročito agregat: podupit. Ne umnožava redove.
- Treba ti **samo da li postoji**: `EXISTS`. Sa `NOT` ispred daje i najveći red u grupi, jer iznad njega nema nikoga: [zadatak 184](problem:0184#niko_nema_vise).

## Zamke

- **Zaboravljen prefiks.** Ime kolone se prvo traži u unutrašnjem upitu. U `WHERE personId = personId` obe strane su zato unutrašnja kolona, i uslov je tačan za svaki red u kom je ona poznata.
- **`NOT IN` i `NULL`.** Ako podupit vrati makar jedan `NULL`, `NOT IN` ne propušta nijedan red. `NOT EXISTS` nema tu osobinu. Lek je `WHERE kolona IS NOT NULL` u podupitu. Vidi [zadatak 183](problem:0183#ne_u_listi).
- **Ime izvedene tabele.** MySQL traži `AS nesto` iza podupita u `FROM`; SQLite ne.
- **`LIMIT` unutar `IN`.** MySQL ga ne prima. Na mestu jedne vrednosti ga prima.
- **`LIMIT 1` kao lek za grešku 1242.** Greška nestane, ali se vraća proizvoljan red. Prvo odluči koji je red pravi, pa dodaj i `ORDER BY`.
- **Menjanje tabele koja se čita.** MySQL ne da da `DELETE` čita istu tabelu u podupitu, osim kroz izvedenu tabelu. To je tema [zadatka 196](problem:0196#izvedena).
