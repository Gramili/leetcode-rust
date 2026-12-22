---
title: Deleting rows
serbian: Brisanje redova
summary: DELETE uklanja redove koji ispunjavaju uslov. Kad uslov gleda istu tabelu, odluka mora da bude gotova pre prvog brisanja.
related: podupit, samospajanje, prozorska-funkcija, group-by-i-agregati, null-u-sql, relaciona-tabela, baze-podataka
---
## Čemu služi

`DELETE` uklanja cele redove iz tabele. Ne vraća tabelu, kao `SELECT`, nego samo menja stanje. Zato se ni greška ne vidi u rezultatu, nego tek kad neko potraži red kog više nema.

```sql
CREATE TABLE Person (id INTEGER PRIMARY KEY, email TEXT);
INSERT INTO Person VALUES (5, 'ana'), (2, 'bob'), (1, 'ana'), (6, 'ana');

DELETE FROM Person WHERE id = 2;
SELECT id FROM Person ORDER BY id;   -- 1, 5, 6
```

Uslov u `WHERE` se piše isto kao kod `SELECT`. Briše se red za koji je uslov **tačan**. Ako je nepoznat, zbog [NULL-a](pojam:null-u-sql), red ostaje.

## Kad uslov gleda istu tabelu

Dok je uslov o jednom redu, nema nikakve teškoće. Ona nastaje kad odluka o jednom redu zavisi od **drugih redova iste tabele**, a ti drugi upravo nestaju.

Uzmi pravilo „obriši red ako postoji drugi sa istom adresom“ i tri ista reda:

```niz
pre brisanja | [5] [1] [6]
prvo odluči, pa briši | ~5 ~1 ~6
briši usput | ~5 ~1 {6}
treba | ~5 {1} ~6
```

Ako se odluči unapred, svaki red ima para, i nestanu svi. Ako se briše usput, poslednji ostane bez para i preživi. Dva ishoda iz istog uslova, i nijedan nije traženi. Korak po korak: [Delete Duplicate Emails](problem:0196#zadatak).

Iz ovoga slede dva pravila:

1. Uslov neka važi za red **bez obzira na to šta je već obrisano**. „Postoji isti sa manjim `id`-om“ je takav: red sa najmanjim `id`-om nikad ne nestaje, pa ga svi ostali uvek nađu.
2. Spisak redova neka bude **izračunat pre** prvog brisanja.

## Greška 1093 u MySQL-u

MySQL drugo pravilo nameće. Ovaj upit odbija:

```sql
DELETE FROM Person
WHERE id NOT IN (SELECT MIN(id) FROM Person GROUP BY email);
-- MySQL: You can't specify target table 'Person' for update in FROM clause
```

SQLite 3.40 i MariaDB 10.11 ga izvrše ispravno, pa se greška ne vidi dok se ne pređe na MySQL. Rešenje je još jedan omotač, izvedena tabela:

```sql
DELETE FROM Person
WHERE id NOT IN (
  SELECT keep FROM (
    SELECT MIN(id) AS keep FROM Person GROUP BY email
  ) AS t
);
```

Tabela `t` se izračuna i sačuva sa strane, pa brisanje više ne čita `Person`. Ceo postupak je u sceni [Spisak za čuvanje](problem:0196#izvedena).

Od verzije 5.7 MySQL ume izvedenu tabelu da **stopi** sa spoljnim upitom, i greška se vrati. Po dokumentaciji to sprečavaju agregat, `GROUP BY`, `DISTINCT`, `LIMIT`, `UNION` ili prozorska funkcija u njoj. Ako tvoj podupit nema nijedno od toga, dodaj `DISTINCT`. (Pravi MySQL ovde nije bio dostupan, pa je ovaj odeljak preuzet iz dokumentacije, osim ponašanja SQLite-a i MariaDB-a.)

## Tri načina da se izabere šta nestaje

- **Spisak onih koji ostaju**, pa `NOT IN`. Po jedan `id` iz svake [grupe](pojam:group-by-i-agregati). Cena ne zavisi od broja ponavljanja.
- **Spisak onih koji nestaju**, pa `IN`. Dobija se [samospajanjem](pojam:samospajanje): [postoji manji primerak](problem:0196#manji). Kratak je kad je viška malo, a vrlo spor kad je jedna vrednost upisana hiljadu puta.
- **Redni broj primerka.** [Prozorska funkcija](pojam:prozorska-funkcija) numeriše redove u grupi, pa se briše sve [posle prvog](problem:0196#brojevi). Jedini od tri lako prima pravilo kao „ostavi tri najnovija“.

MySQL i MariaDB imaju i brisanje direktno iz spoja. Ime iza `DELETE` kaže iz koje se kopije briše:

```sql
-- MySQL i MariaDB; SQLite ovaj oblik nema.
DELETE p2
FROM Person AS p1
JOIN Person AS p2 ON p2.email = p1.email AND p2.id > p1.id;
```

## Kako se briše bez straha

1. Isti `WHERE` prvo pusti sa `SELECT *`. Pročitaj šta bi nestalo, i koliko redova.
2. Otvori transakciju: `START TRANSACTION` u MySQL-u, `BEGIN` u SQLite-u.
3. Obriši, pa uporedi broj obrisanih redova sa onim iz prvog koraka.
4. Ako se slaže, `COMMIT`. Ako ne, `ROLLBACK`, i tabela je kakva je bila.

Posle `COMMIT`-a povratka nema, osim iz rezervne kopije.

## Složenost

Samo uklanjanje košta srazmerno broju obrisanih redova, i to za svaki indeks tabele posebno, jer red mora da nestane i iz njih. Nalaženje tih redova košta isto koliko i odgovarajući `SELECT`.

Brisanje vrlo mnogo redova odjednom dugo drži zaključane redove i pravi veliki dnevnik izmena. Tada se briše u delovima, po nekoliko hiljada. Kad treba isprazniti celu tabelu, `TRUNCATE` je brži, ali u MySQL-u ne može da se poništi.

## Zamke

- **`DELETE` bez `WHERE`** briše sve. Baza ne pita da li je to bila namera.
- **`NOT IN` i `NULL`.** Jedan `NULL` na spisku, i ne obriše se ništa.
- **`GROUP BY` i `NULL`.** Svi redovi bez vrednosti čine jednu grupu, pa od njih ostane samo jedan, iako možda nemaju veze jedan sa drugim.
- **Veze iz drugih tabela.** Strani ključ ili spreči brisanje, ili sa `ON DELETE CASCADE` obriše i povezane redove. Proveri koje je podešeno.
- **Duplikati se vraćaju.** Brisanje ne sprečava nove. To radi samo jedinstven indeks, dodat odmah posle.

## Kada ne brisati

Kad podatak možda zatreba, ili mora da se zna da je postojao, redovi se samo označe, na primer kolonom `deleted_at`. Cena je što svaki upit mora da izostavi označene, i što jedinstven indeks mora da ih preskoči.

Kod nizova u memoriji isto pitanje glasi drugačije: kako ukloniti elemente dok se kroz niz prolazi. Tu odluku i brisanje spaja [retain](pojam:retain), a za strukture iz kojih se teško briše iz sredine postoji [lenjo brisanje](pojam:lenjo-brisanje).
