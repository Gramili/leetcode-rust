---
title: GROUP BY and aggregates
serbian: GROUP BY i agregati
summary: GROUP BY od svih redova sa istim ključem pravi jedan, a agregati (COUNT, SUM, MAX) kažu šta o grupi ostaje zapisano.
related: prozorska-funkcija, podupit, spajanje-tabela, baze-podataka, relaciona-tabela, null-u-sql, samospajanje, prebrojavanje, uslovni-agregat
---
## Čemu služi

Mnoga pitanja nisu o pojedinačnom redu, nego o gomili: koliko porudžbina ima svaki kupac, kolika je najveća plata u odeljenju, koji email se ponavlja. Odgovor tada nema onoliko redova koliko i tabela, nego onoliko koliko ima različitih kupaca, odeljenja ili adresa.

`GROUP BY` kaže **po čemu** se redovi slažu na gomile. Agregat kaže **šta** se iz svake gomile čita: broj redova, zbir, najveća vrednost. Sve ostalo o pojedinačnim redovima se gubi, i iz toga potiču i korist i skoro sve zamke.

Svi primeri rade nad ovom tabelom:

```sql
CREATE TABLE Employee (name TEXT, dept TEXT, salary INTEGER);
INSERT INTO Employee VALUES
  ('Ana', 'IT', 90), ('Bob', 'IT', 80), ('Ceca', 'HR', 80),
  ('Dule', 'HR', NULL), ('Eva', 'IT', 90);
```

```sql
SELECT dept, COUNT(*) AS ljudi, MAX(salary) AS najvise
FROM Employee
GROUP BY dept
ORDER BY dept;
-- HR 2 80
-- IT 3 90
```

## Kako radi

Zamisli jednu fioku za svaku vrednost ključa. Redovi se čitaju jedan po jedan, i svaki promeni samo ono što piše na njegovoj fioci. Za `MAX(salary)`, sa redovima poređanim kao u tabeli:

```niz
red | [90]:IT (80):IT [80]:HR (NULL):HR (90):IT
IT | {90} 90 90 90 90
HR | _ _ {80} 80 80
```

Istaknuti su redovi koji su promenili broj na svojoj fioci; ostali su samo upoređeni sa njim. Ljudi se nigde ne čuvaju. Od svih redova iz IT-a ostaje jedan broj, pa je memorija srazmerna broju **grupa**, a ne broju redova. Isti rad, red po red, prikazuje scena [MAX i spoj](problem:0184#spoj).

Baza ima dva uobičajena načina:

- **Heš tabela**: ključ vodi do fioke, kao [HashMap](pojam:hashmap) u programu. Jedan prolaz, O(n) u proseku.
- **Uređivanje**: redovi se urede po ključu, pa grupe stoje jedna za drugom. To je O(n log n), ali ako po ključu već postoji indeks, uređivanje otpada.

SQLite koristi drugi način, i u planu se to vidi kao `USE TEMP B-TREE FOR GROUP BY`. Izlaz zato često izgleda uređen po ključu. Na to se ne treba oslanjati: bez `ORDER BY` redosled nije obećan, a u MySQL-u je od verzije 8 i stvarno drugačiji.

## Šta sme da stoji u SELECT-u

Jedan red izlaza predstavlja celu grupu. Zato u `SELECT`-u imaju smisla samo dve stvari: kolona iz `GROUP BY`, jer je ista za celu grupu, i agregat, jer je izračunat iz cele grupe.

```sql
-- GREŠKA u MySQL-u, 1055: koje ime, kad ih je u grupi tri?
SELECT dept, name, MAX(salary)
FROM Employee
GROUP BY dept;
```

MySQL ovo odbija dok je uključen `ONLY_FULL_GROUP_BY`, a od verzije 5.7 je uključen unapred. SQLite prima i bira sam: uz jedan `MAX` ili `MIN` uzima red u kome je ta vrednost, a inače proizvoljan. U oba slučaja dobija se **jedno** ime. Kad najveću platu ima dvoje, jedno od njih nestane bez poruke.

Izuzetak je kolona koju ključ određuje. Ako se grupiše po `id`-u, koji je primarni ključ, onda svaka grupa ima jedno ime, i MySQL dozvoljava da se `name` napiše.

## Broj je jedno, a red drugo

„Kolika je najveća plata“ i „ko je prima“ su dva pitanja. `GROUP BY` odgovara na prvo. Za drugo postoje dva puta:

- nađi broj, pa ga [spoji](pojam:spajanje-tabela) nazad sa tabelom, po ključu **i** po vrednosti, kao u sceni [MAX i spoj](problem:0184#spoj);
- ne sabijaj redove uopšte, nego uz svaki upiši mesto u grupi. To radi [prozorska funkcija](pojam:prozorska-funkcija), kao u sceni [RANK](problem:0184#rang).

Čim zatreba više od jednog reda po grupi, na primer tri najveće plate, `MAX` više ne pomaže i ostaje drugi put: [zadatak 185](problem:0185#rang).

## WHERE i HAVING

Oba filtriraju, ali u različitom trenutku. `WHERE` bira **redove** pre slaganja na gomile, a `HAVING` bira **gomile** kad su već izbrojane.

```sql
SELECT dept, COUNT(*) AS ljudi
FROM Employee
WHERE salary >= 80        -- Dule ispada pre brojanja
GROUP BY dept
HAVING COUNT(*) >= 2;     -- HR sada ima jednog, pa ispada
-- IT 3
```

Uslov nad agregatom u `WHERE` ne prolazi, jer zbir tada još ne postoji. Obrnuto, uslov nad običnom kolonom u `HAVING` ume da prođe, ali se nepotrebno slažu redovi koji će ionako biti bačeni. Najkraći primer za `HAVING` je traženje ponovljenih vrednosti, `HAVING COUNT(*) > 1`, u [zadatku 182](problem:0182#grupe).

Kad uslov važi samo za **jedan** od brojeva u izveštaju, na primer za otkazane, ali ne i za sve vožnje, ne može ni u `WHERE` ni u `HAVING`. Tada ide u sam agregat: [uslovni agregat](pojam:uslovni-agregat), kao u [zadatku 262](problem:0262#dva_spajanja).

## Šta agregat radi sa NULL

Agregati preskaču [NULL](pojam:null-u-sql), osim `COUNT(*)`, koji broji redove, a ne vrednosti.

```sql
SELECT COUNT(*) AS redova, COUNT(salary) AS poznatih,
  COUNT(DISTINCT salary) AS razlicitih, AVG(salary) AS prosek
FROM Employee;
-- 5 4 2 85.0
```

Prosek je 85, jer se deli sa 4, a ne sa 5. Ako nepoznata plata treba da se računa kao nula, to mora da piše: `AVG(COALESCE(salary, 0))`.

U `GROUP BY` je obrnuto od običnog poređenja: svi redovi kojima je ključ `NULL` idu u **istu** grupu, iako `NULL = NULL` nije tačno.

## Prazan ulaz

Agregat bez `GROUP BY` uvek vraća tačno jedan red. Sa `GROUP BY` vraća po red za svaku grupu, a kad redova nema, nema ni grupa.

```sql
SELECT COUNT(*), MAX(salary) FROM Employee WHERE salary > 500;
-- 0 NULL

SELECT dept, COUNT(*) FROM Employee WHERE salary > 500 GROUP BY dept;
-- bez ijednog reda
```

Prvi oblik je koristan kad odgovor mora da bude `NULL`, a ne prazan rezultat. Na tome počiva scena [MAX ispod MAX](problem:0176#max_ispod_max). Drugi objašnjava zašto kupac bez porudžbina nikad ne dobije nulu: njega u tabeli porudžbina nema, pa nema ni grupe. Nula se dobija kad se krene od kupaca, sa `LEFT JOIN`, i broji kolona iz **desne** tabele, na primer `COUNT(o.id)`. `COUNT(*)` bi tu dao 1, jer broji i red dopunjen sa `NULL`.

## Ključ od više kolona i izračunat ključ

`GROUP BY a, b` pravi grupu za svaki **par** vrednosti. Što je više kolona u ključu, grupe su manje. Dodavanje kolone samo da bi nestala greška 1055 zato menja rezultat: `GROUP BY dept, name` svakog čoveka stavi u njegovu grupu.

Nekad je baš to potrebno. U sceni [Spoj i GROUP BY](problem:0178#spoj) u ključ ulazi i `id`, da se dva učesnika sa istom ocenom ne bi spojila u jedan red.

Ključ može i da se izračuna. Scena [Ostrva](problem:0180#ostrva) uzastopne jednake redove skuplja tako što im prvo izračuna zajedničku oznaku, pa grupiše po njoj.

## Zamke

- **Spajanje pre sabiranja.** Ako red iz leve tabele ima tri para, u zbir ulazi tri puta. Prvo saberi, pa spoji.
- **`COUNT(kolona)` umesto `COUNT(*)`.** Razlikuju se tek kad se pojavi `NULL`, dakle obično kasnije.
- **`COUNT` gde treba `COUNT(DISTINCT ...)`.** Prvi broji redove, a drugi vrednosti. Na tome se lomi scena [Prebroj veće](problem:0185#prebroj_vece).
- **Dva najveća odjednom.** `MAX(datum), MAX(id)` ne moraju da budu iz istog reda. Za „poslednji red“ treba mesto u grupi, a ne dva maksimuma.
- **Grupisanje po imenu** umesto po ključu. Dva odeljenja istog imena postanu jedno.

## Kada ne treba

Kad redovi moraju da ostanu, a treba im samo dodati zbir ili mesto, to je posao za [prozorsku funkciju](pojam:prozorska-funkcija). Kad treba samo znati da li bar jedan red postoji, `EXISTS` sme da stane kod prvog, a `COUNT(*) > 0` broji do kraja. Kad treba jedna najveća vrednost u celoj tabeli, `GROUP BY` nije ni potreban: dovoljan je sam `MAX`.
