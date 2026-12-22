---
title: Table join
serbian: Spajanje tabela
summary: JOIN pravi parove redova iz dve tabele po uslovu, a LEFT JOIN uz to čuva i leve redove koji par nisu našli.
related: baze-podataka, relaciona-tabela, podupit, null-u-sql, samospajanje, hes-tabela
---
## Ideja

Podaci o istoj stvari često stoje u dve tabele: osobe u jednoj, njihove adrese u drugoj. Povezuje ih samo jednaka vrednost, na primer `personId`. Spajanje je postupak koji od dva reda sa istom vrednošću napravi jedan širi red.

`JOIN` pita: koji parovi redova zadovoljavaju uslov iz `ON`? `LEFT JOIN` pita isto, i dodaje obećanje: nijedan red leve tabele neće nestati.

## Najjednostavnija slika: svaki sa svakim

Spajanje se najlakše razume u dva koraka. Prvo se zamisle svi mogući parovi, a zatim se zadrže oni za koje je uslov tačan.

```sql
CREATE TABLE Person (personId INTEGER, firstName TEXT);
CREATE TABLE Address (personId INTEGER, city TEXT);
INSERT INTO Person VALUES (1, 'Ana'), (2, 'Bob'), (3, 'Mila');
INSERT INTO Address VALUES (2, 'Nis'), (3, 'Rim'), (4, 'Split');

SELECT COUNT(*) FROM Person, Address;        -- 9, svaki sa svakim

SELECT p.firstName, a.city
FROM Person AS p JOIN Address AS a
  ON a.personId = p.personId;                -- Bob Nis, Mila Rim

SELECT p.firstName, a.city
FROM Person AS p LEFT JOIN Address AS a
  ON a.personId = p.personId;                -- Ana NULL, Bob Nis, Mila Rim
```

Ovo je **značenje** spajanja, a ne način na koji se izvršava. Nijedna baza neće praviti devet parova ako ne mora.

## Vrste

| vrsta | šta ostaje |
|---|---|
| `JOIN` (isto što i `INNER JOIN`) | samo parovi |
| `LEFT JOIN` | parovi, i svi levi redovi bez para, sa `NULL` desno |
| `RIGHT JOIN` | isto, samo obrnuto; gotovo uvek se čitljivije piše kao `LEFT JOIN` |
| `FULL JOIN` | parovi, i redovi bez para sa obe strane; MySQL ga nema |
| `CROSS JOIN` | svaki sa svakim, bez uslova |

`LEFT JOIN` može da se sastavi od prostijih delova: parovi iz običnog `JOIN`, pa uz njih levi redovi za koje par ne postoji. Upravo to radi scena [Dve gomile](problem:0175#dve_gomile).

## Kako se par stvarno traži

Upit kaže šta se traži, a **bira baza** kako. Tri su glavna načina, za levu tabelu od n i desnu od m redova:

- **Petlja u petlji.** Za svaki levi red pročitaj celu desnu tabelu. O(n · m). Dobro samo kad je jedna strana sasvim mala.
- **Petlja sa indeksom.** Za svaki levi red potraži vrednost u indeksu desne tabele. O(n log m). Najčešći slučaj, jer su kolone po kojima se spaja obično indeksirane.
- **Heš spoj.** Jednom pročitaj manju tabelu i složi je u [heš tabelu](pojam:hes-tabela), pa jednom pročitaj drugu i za svaki red pogledaj u heš. O(n + m), uz memoriju za jednu tabelu. To je animacija u sceni [LEFT JOIN](problem:0175#spoj).

Koji je izabran vidi se naredbom `EXPLAIN` u MySQL-u, odnosno `EXPLAIN QUERY PLAN` u SQLite-u. SQLite na primer nema heš spoj, ali kad indeksa nema, sam napravi privremeni.

## Koliko redova izlazi

Ovo je pitanje koje vredi postaviti pre svakog spajanja. Levi red daje **onoliko redova koliko ima parova**:

- desna kolona je jedinstvena (na primer, ključ): najviše jedan;
- nije jedinstvena: po jedan za svaki par, pa se levi red **umnoži**.

```sql
CREATE TABLE Customer (id INTEGER, name TEXT);
CREATE TABLE Orders (customerId INTEGER, amount INTEGER);
INSERT INTO Customer VALUES (1, 'Ana'), (2, 'Bob');
INSERT INTO Orders VALUES (1, 10), (1, 20);

SELECT c.name, o.amount
FROM Customer AS c LEFT JOIN Orders AS o
  ON o.customerId = c.id;      -- Ana 10, Ana 20, Bob NULL
```

Umnožavanje nije greška dok je očekivano. Postaje greška kad se posle njega sabira nešto iz leve tabele, jer se isti red tada sabere više puta.

## ON ili WHERE

Kod običnog `JOIN` je svejedno gde stoji uslov. Kod `LEFT JOIN` nije. `ON` odlučuje šta je par, a `WHERE` naknadno briše gotove redove:

```sql
CREATE TABLE P (id INTEGER, name TEXT);
CREATE TABLE A (id INTEGER, state TEXT);
INSERT INTO P VALUES (1, 'Ana'), (2, 'Bob');
INSERT INTO A VALUES (2, 'Srbija');

SELECT P.name, A.state FROM P LEFT JOIN A
  ON A.id = P.id AND A.state = 'Srbija';  -- Ana NULL, Bob Srbija
SELECT P.name, A.state FROM P LEFT JOIN A
  ON A.id = P.id
WHERE A.state = 'Srbija';                 -- Bob Srbija
```

U drugom upitu je Anin red prvo sačuvan, pa obrisan, jer `NULL = 'Srbija'` nije tačno. Zašto, objašnjava [NULL u SQL-u](pojam:null-u-sql).

## Kada spajanje nije potrebno

- **Pitaš samo da li par postoji.** `WHERE EXISTS (...)` ne umnožava redove. Njegova negacija daje redove bez para, kao u [zadatku 183](problem:0183#ne_postoji). Isto daje `LEFT JOIN` uz `WHERE o.id IS NULL`, i to se zove [antispoj](problem:0183#spoj).
- **Treba ti jedna izračunata vrednost po redu**, na primer broj porudžbina. [Podupit](pojam:podupit) sa `COUNT` je često kraći.
- **Obe uloge igra ista tabela.** To je i dalje spajanje, ali ima svoje zamke: [samospajanje](pojam:samospajanje).

## Zamke

- **Običan `JOIN` gde je trebalo `LEFT`.** Redovi nestanu bez ijedne poruke. Scena [Zadatak](problem:0175#zadatak) u zadatku 175 pokazuje baš to.
- **Zaboravljen uslov.** Bez `ON` nastaje svaki sa svakim: od dve tabele sa po 10.000 redova, 100 miliona.
- **Pogrešna kolona.** `a.addressId = p.personId` je ispravan SQL i ponekad čak nešto i nađe, jer su oba broja.
- **`NULL` u koloni po kojoj se spaja** nikad nema par, čak ni sa drugim `NULL`.
- **Redosled redova nije obećan.** Ako je važan, mora da postoji `ORDER BY`.
