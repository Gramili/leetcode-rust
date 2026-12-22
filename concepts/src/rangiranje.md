---
title: Ranking
serbian: Rangiranje
summary: Dodeljivanje mesta po vrednosti; ključno pitanje je šta dobijaju jednake vrednosti i prva posle njih.
related: prozorska-funkcija, podupit, baze-podataka, null-u-sql, sortiranje, izbor-k-tog-elementa, susedni-redovi
---
## Čemu služi

Rang je odgovor na pitanje „koji je ovo po veličini“. Potreban je za tabele sa rezultatima, za „tri najbolja u svakoj grupi“, za drugu najveću vrednost i za listanje strana.

Dok su sve vrednosti različite, posao je samo [sortiranje](pojam:sortiranje) i brojanje. Teškoća počinje kad su dve vrednosti jednake, jer tada postoje tri razumna odgovora, a baza ima funkciju za svaki.

## Tri pravila

Ocene od najveće: 400, 400, 385, 365, 365, 350.

```niz
ocena | (400) (400) 385 (365) (365) 350
ROW_NUMBER | 1 2 3 4 5 6
RANK | 1 1 [3] 4 4 [6]
DENSE_RANK | {1} {1} {2} {3} {3} {4}
```

- `ROW_NUMBER` broji **redove**. Jednake ocene dobijaju različite brojeve, i nije određeno koja će dobiti manji.
- `RANK` je broj **redova sa većom ocenom**, plus jedan. Jednaki dele mesto, a posle njih ostaje rupa, jer su zauzeli više mesta.
- `DENSE_RANK` je broj **različitih većih ocena**, plus jedan. Jednaki dele mesto, a rupe nema.

Tabela `Scores` sa tim ocenama, i sve tri u jednom upitu:

```sql
SELECT score,
  ROW_NUMBER() OVER (ORDER BY score DESC) AS red,
  RANK()       OVER (ORDER BY score DESC) AS mesto,
  DENSE_RANK() OVER (ORDER BY score DESC) AS razred
FROM Scores
ORDER BY score DESC, red;
-- 400 1 1 1
-- 400 2 1 1
-- 385 3 3 2
-- 365 4 4 3
-- 365 5 4 3
-- 350 6 6 4
```

Razlika se vidi korak po korak u sceni [Zadatak](problem:0178#zadatak) zadatka 178.

## Kako izabrati

Pitaj šta znači reč „treći“:

| pitanje | funkcija |
|---|---|
| treće mesto na trci, posle dva prva nema drugog | `RANK` |
| treća **različita** vrednost, na primer treća najveća plata | `DENSE_RANK` |
| tačno tri reda, ko god bio jednak | `ROW_NUMBER` |

`ROW_NUMBER` služi i kad jednakost uopšte nije pitanje: da se iz svake grupe uzme jedan red ili da se redovima dodele brojevi bez praznina, kao u rešenju [Ostrva](problem:0180#ostrva).

## Kako se računa

Kad su vrednosti uređene, dovoljno je uporediti svaku sa prethodnom. Za gusti rang brojač raste samo kad se vrednost promeni:

```niz
kreće se od 1 | [400]:1 400 385 365 365 350
ista, brojač stoji | (400):1 [400]:1 385 365 365 350
promena, +1 | ~400:1 (400):1 [385]:2 365 365 350
```

To je tačno zato što u uređenom nizu jednake vrednosti stoje jedna do druge. Svaka promena je zato vrednost koje do tada nije bilo, i broj promena je broj različitih vrednosti. Vidi [DENSE_RANK na delu](problem:0178#dense_rank).

## Po grupama

`PARTITION BY` pokreće brojanje iz početka za svaku grupu. Tabela `Employee` ima ime, odeljenje i platu: Ana (IT, 90), Bo (IT, 90), Ceca (IT, 70), Dule (HR, 60).

```sql
SELECT name, dept,
  DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS razred
FROM Employee
ORDER BY dept, razred, name;
-- Dule HR 1
-- Ana IT 1
-- Bo IT 1
-- Ceca IT 2
```

Tako se rešava „prve tri plate u svakom odeljenju“, u zadatku [Department Top Three Salaries](problem:0185#rang), i „najveća plata po odeljenju“, u zadatku [Department Highest Salary](problem:0184#rang).

## Bez prozorske funkcije

Definicija gustog ranga može da se prepiše u [podupit](pojam:podupit): koliko ima različitih ocena koje nisu manje od ove?

```sql
SELECT s.score,
  (SELECT COUNT(DISTINCT t.score)
   FROM Scores AS t
   WHERE t.score >= s.score) AS razred
FROM Scores AS s
ORDER BY s.score DESC;
-- 400 1
-- 400 1
-- 385 2
-- 365 3
-- 365 3
-- 350 4
```

Radi u svakoj bazi, ali za svaki red ponovo prebrojava druge, pa je O(n²). [Prozorska funkcija](pojam:prozorska-funkcija) jednom uredi redove, O(n log n), i prođe kroz njih jednom. Kad treba rang samo jedne vrednosti, podupit je ipak bolji: tada je to jedno brojanje.

## Zamke

- **Primer bez jednakih vrednosti ne otkriva ništa.** Sve tri funkcije tada daju isto. Ako su jednake samo najniže, `RANK` i `DENSE_RANK` se i dalje ne razlikuju. Probaj sa jednakima na vrhu.
- **Nestalan `ROW_NUMBER`.** Uz `ORDER BY score` jednaki redovi mogu pri svakom pokretanju da zamene mesta. Dodaj kolonu koja ih razdvaja: `ORDER BY score DESC, id`.
- **Rang u `WHERE`.** Prozor se računa posle `WHERE`, pa uslov nad rangom ide u spoljni upit.
- **Ime `rank`.** U MySQL-u 8 je rezervisana reč. Piši ga u obrnutim navodnicima ili izaberi drugo ime.
- **`NULL` u koloni.** I on dobija rang. U SQLite-u i MySQL-u se računa kao manji od svega, a neke druge baze ga stavljaju na suprotan kraj. Vidi [NULL u SQL-u](pojam:null-u-sql).

## Kada rang ne treba

Za „najveći“ je dovoljan `MAX`, a za „deset najvećih redova“ `ORDER BY ... LIMIT 10`: baza tada ne mora da dodeli mesto svim ostalima. Isto važi i u programu, gde se umesto punog sortiranja koristi [izbor k-tog elementa](pojam:izbor-k-tog-elementa).
