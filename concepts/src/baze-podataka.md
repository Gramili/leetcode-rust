---
title: Databases
serbian: Baze podataka
summary: Podaci su u tabelama, a upit kaže šta treba dobiti; kojim putem, bira sama baza.
related: relaciona-tabela, spajanje-tabela, podupit, null-u-sql, group-by-i-agregati, prozorska-funkcija, rangiranje, susedni-redovi
---
## Ideja

U programu se piše **kako**: petlja, mapa, uslov. U SQL-u se piše **šta**: koje kolone, iz kojih tabela, uz koji uslov. Put do rezultata bira deo baze koji se zove optimizator.

To menja i način razmišljanja. Umesto „prođi kroz osobe i za svaku potraži adresu“, kaže se „hoću redove u kojima je `personId` jednak“. Da li će se prolaziti petljom, kroz indeks ili preko heš tabele, zavisi od podataka, i može da se promeni a da se upit ne menja.

## Od čega se sastoji upit

Upit se piše jednim redom, a **zamišlja** drugim. Ovo je redosled koji objašnjava šta je gde dozvoljeno:

1. `FROM` i `JOIN`: sastavi radne redove iz tabela.
2. `WHERE`: odbaci redove koji ne ispunjavaju uslov.
3. `GROUP BY`: skupi preostale u grupe, i izračunaj agregate.
4. `HAVING`: odbaci grupe.
5. `SELECT`: izračunaj kolone; tu spadaju i prozorske funkcije.
6. `DISTINCT`: izbaci jednake redove.
7. `ORDER BY`: uredi.
8. `LIMIT` i `OFFSET`: odseci.

Iz ovog spiska se vidi zašto `WHERE MAX(salary) = 300` ne prolazi (agregat još ne postoji), zašto se po mestu iz prozorske funkcije filtrira tek u spoljnom upitu, i zašto `DISTINCT` u [zadatku 176](problem:0176#preskoci_jednu) deluje pre nego što se jedan red preskoči.

```sql
CREATE TABLE Employee (id INTEGER, dept TEXT, salary INTEGER);
INSERT INTO Employee VALUES
  (1, 'A', 300), (2, 'A', 100), (3, 'B', 200), (4, 'B', 50), (5, 'C', 90);

SELECT dept, MAX(salary) AS top
FROM Employee
WHERE salary >= 100        -- otpadaju 50 i 90, a sa njima i odeljenje C
GROUP BY dept
HAVING COUNT(*) > 1        -- B sada ima samo jedan red
ORDER BY top DESC;         -- A 300
```

Stvarni redosled izvršavanja sme da bude drugačiji, dok god je rezultat isti.

## Indeks i plan

**Indeks** je uređena kopija jedne ili više kolona, sa vezom ka redu. Pretraga u njemu je kao [binarna pretraga](pojam:binarna-pretraga), O(log n), a ne čitanje cele tabele. Cena je što se pri svakom upisu menja i on.

**Plan** je način izvršavanja koji je baza izabrala. `EXPLAIN` u MySQL-u i `EXPLAIN QUERY PLAN` u SQLite-u ga ispisuju. U SQLite-u je najvažnija razlika između `SCAN` (čita sve) i `SEARCH ... USING INDEX` (traži).

Zbog toga upit sam po sebi nema jednu složenost. Upit iz [zadatka 177](problem:0177#preskoci) bez indeksa čita sve plate, a sa indeksom samo prvih nekoliko.

## Kako se rešava SQL zadatak

1. **Koliko redova izlazi, i šta je jedan red?** Po jedan za osobu, za odeljenje, ili tačno jedan ukupno. To odmah kaže da li treba `LEFT JOIN`, `GROUP BY` ili agregat.
2. **Šta kad para nema, kad je tabela prazna, kad su vrednosti jednake?** Tu greši većina ispravnih na prvi pogled upita.
3. **Koji je najprostiji upit koji to kaže?** Tek posle toga se gleda plan.

## Kako se ovde proverava

Svaki upit iz SQL zadataka se pri izradi stranice izvršava u SQLite-u, nad primerima i slučajnim tabelama, i poredi sa animacijom. Redosled redova se gleda samo kad ga zadatak propisuje. Vreme se ne meri, jer bi važilo za jednu bazu i jedan raspored podataka.

LeetCode koristi MySQL, a SQLite nije isti. Razlike na koje se u ovim zadacima nailazi:

| situacija | MySQL | SQLite |
|---|---|---|
| podupit na mestu vrednosti vrati dva reda | greška | uzme prvi |
| izraz iza `OFFSET` | ne prima | prima |
| podupit u `FROM` bez imena | greška | prima |
| tekst upisan u brojčanu kolonu | u strogom režimu greška | prima |
| poređenje teksta, velika i mala slova | najčešće jednaka | različita |

## Kada upit nije pravo mesto

- **Formatiranje i prikaz** su lakši u programu.
- **Račun u kom svaki korak zavisi od prethodnog** može da se napiše rekurzivnim upitom, ali se petlja u programu lakše čita i proverava.
- **Obrnuto je češća greška:** program učita celu tabelu, pa u petlji filtrira, spaja i sabira. To je posao baze, i ona ga radi bez slanja redova kroz mrežu. Posebno je skup oblik „N + 1“, u kom se za svaki red šalje novi upit.

## Zamke

- **Bez `ORDER BY` redosled nije obećan**, ni kad godinama izgleda isto.
- **Jedan primer nije dokaz.** Upit sa običnim `JOIN` u [zadatku 175](problem:0175#zadatak) je tačan dok god svi imaju adresu.
- **[NULL](pojam:null-u-sql) nije vrednost**, pa poređenja sa njim ćutke izbacuju redove.
- **Upit sastavljen lepljenjem teksta** iz programa otvara vrata tuđim naredbama. Vrednosti se šalju kao parametri.
