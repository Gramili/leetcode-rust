---
title: Self join
serbian: Samospajanje
summary: Ista tabela se u upitu navede dvaput, pod dva imena, da bi se dva njena reda našla jedan pored drugog.
related: spajanje-tabela, relaciona-tabela, baze-podataka, podupit, group-by-i-agregati, susedni-redovi, prozorska-funkcija
---
## Ideja

`WHERE` vidi samo jedan red. Mnoga pitanja su, međutim, o **dva reda iste tabele**: da li zaposleni zarađuje više od svog šefa, da li se ista adresa javlja još negde, da li je danas toplije nego juče.

Samospajanje takva dva reda stavi u jedan. Ista tabela se u `FROM`-u pojavi dvaput, pod dva imena, i spoji se kao da su to dve tabele. Posle toga je pitanje o dva reda opet pitanje o jednom, samo širem.

Posebne naredbe za to nema. To je običan `JOIN`, pa važi sve što i za [spajanje tabela](pojam:spajanje-tabela). Podaci se ne udvajaju: baza čita istu tabelu na dva mesta.

## Dva imena su dve uloge

```sql
CREATE TABLE Employee (id INTEGER, name TEXT, salary INTEGER, managerId INTEGER);
INSERT INTO Employee VALUES
  (1, 'Vera', 100, NULL), (2, 'Boris', 70, 1),
  (3, 'Ana', 85, 2),      (4, 'Goran', 60, 2);

SELECT e.name, e.salary, m.name, m.salary
FROM Employee AS e               -- e: zaposleni
JOIN Employee AS m               -- m: njegov šef
  ON m.id = e.managerId;
-- Boris 70 Vera 100, Ana 85 Boris 70, Goran 60 Boris 70
```

Skraćenice ovde nisu ukras. Bez njih svaka kolona postoji dvaput, i upit ne prolazi. A kad već moraju da postoje, neka kažu ulogu: `e` i `m` se čitaju lakše nego `t1` i `t2`.

Uloge se nigde drugde ne vide. Ako se u uslovu zamene, `ON e.id = m.managerId`, upit i dalje radi, samo je `e` sada šef. Zato uslov pročitaj naglas: „šefov broj je onaj koji piše kod zaposlenog“.

Ceo primer, red po red, je u sceni [Samospajanje](problem:0181#spoj) zadatka 181.

## Tri oblika

Razlikuju se po tome šta povezuje dva reda, a od toga zavisi i koliko će parova biti.

**Pokazivač na ključ.** Jedan red nosi `id` drugog: šef, nadređena kategorija, porudžbina koju zamenjuje. Pošto je `id` ključ, par je najviše jedan, pa se redovi ne umnožavaju. Ovo je najbezbedniji oblik.

**Ista vrednost.** Traže se redovi koji se u nečemu slažu, na primer imaju istu adresu. Ključ više ne štiti: k istih redova se međusobno spoji, pa nastane k · (k − 1) / 2 parova. Scena [Parovi redova](problem:0182#parovi) crta baš tu mrežu.

**Pomeren položaj.** Drugi red je sledeći dan ili sledeći broj: `b.id = a.id + 1`. Radi dok u brojevima nema praznina. Šta se desi kad ih ima, pokazuje scena [Trostruki spoj](problem:0180#spoj).

## Red koji nađe samog sebe

Kad se traži ista vrednost, svaki red je isti kao on sam. Bez dodatnog uslova zato i jedinstvena vrednost dobije par:

```sql
CREATE TABLE Person (id INTEGER, email TEXT);
INSERT INTO Person VALUES (1, 'ana'), (2, 'bob'), (3, 'ana');

SELECT a.id, b.id FROM Person AS a JOIN Person AS b
  ON b.email = a.email;                   -- 1 1, 1 3, 2 2, 3 1, 3 3
SELECT a.id, b.id FROM Person AS a JOIN Person AS b
  ON b.email = a.email AND a.id <> b.id;  -- 1 3, 3 1
SELECT a.id, b.id FROM Person AS a JOIN Person AS b
  ON b.email = a.email AND a.id < b.id;   -- 1 3
```

| uslov | šta ostaje | kada |
|---|---|---|
| bez uslova | i red sa samim sobom | nikad kad se traži *drugi* red |
| `a.id <> b.id` | svaki par dvaput, u oba smera | uz svaki red treba spisak njegovih parnjaka |
| `a.id < b.id` | svaki par jednom | trebaju parovi, ili samo da li postoji |

Kod pokazivača na ključ taj uslov ne treba, osim ako red sme da pokazuje na samog sebe.

## Red bez para

Direktor nema šefa, prvi dan nema prethodni, a `managerId` je tada `NULL`. Običan `JOIN` takav red izostavi. Da li je to dobro, zavisi od pitanja:

- „Ko zarađuje **više od** šefa?“ Bez šefa nema poređenja, pa je dobro da ispadne.
- „Ispiši svakoga **i** njegovog šefa.“ Tada treba `LEFT JOIN`, inače spisak zaposlenih nije ceo.

## Koliko košta

Značenje je „svaki sa svakim, pa filter“, ali se tako ne izvršava dok postoji čime da se par nađe:

- **po ključu:** n kratkih pretraga, O(n log n);
- **po koloni sa indeksom:** isto to, plus svi parovi koji zaista postoje;
- **bez indeksa:** baza napravi privremeni indeks ili heš tabelu, ili pročita celu tabelu za svaki red, O(n²).

Dve stvari vredi razdvojiti. Indeks ubrzava *nalaženje* parova, ali ne smanjuje njihov *broj*. Kad je 2.000 adresa isto, parova je 1.999.000, sa indeksom ili bez njega.

## Kada nešto drugo

- **Treba samo koliko ih je istih.** [GROUP BY](pojam:group-by-i-agregati) prebroji u jednom prolazu, bez ijednog para.
- **Treba sused po redosledu.** `LAG` i `LEAD` ([susedni redovi](pojam:susedni-redovi)) gledaju sledeći *red*, a ne sledeću vrednost, pa praznine ne smetaju.
- **Treba samo jedan broj iz drugog reda.** [Podupit](pojam:podupit) je često čitljiviji, i ne umnožava redove. Isti zadatak na oba načina: scena [Podupit po redu](problem:0181#podupit).
- **Nivoa je nepoznato mnogo.** Svaka kopija tabele je jedan korak naviše. Za celu putanju do vrha treba `WITH RECURSIVE`.

Samospajanje je pravi izbor kad odnos dva reda nije ni jednakost ni susedstvo: preklapanje dva termina iste sale, isti kupac sa različitim adresama, dve uplate istog iznosa u razmaku od pet minuta. Uslov se samo dopiše u `ON`.

## Zamke

- **Zamenjene uloge.** Nema poruke, a rezultat je odgovor na obrnuto pitanje.
- **`DISTINCT` kao zakrpa.** Kod ponovljenih vrednosti jeste potreban, jer izlazi red po paru. Kod pokazivača na ključ nije, a ume da bude i greška: dva Marka bi postala jedan.
- **Sabiranje posle spoja.** Šefova plata je u onoliko redova koliko ima podređenih, pa je `SUM(m.salary)` preveliki.
- **`NULL` u koloni po kojoj se spaja** nema par, čak ni sa drugim [NULL](pojam:null-u-sql)-om.
- **Brisanje.** `DELETE` koji gleda istu tabelu ima u MySQL-u svoja ograničenja; o tome govori [brisanje redova](pojam:brisanje-redova).
