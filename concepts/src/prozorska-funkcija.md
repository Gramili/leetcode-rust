---
title: Window function
serbian: Prozorska funkcija
summary: Računa vrednost iz više redova, a svaki red ostaje u rezultatu; OVER kaže koji se redovi gledaju i kojim redom.
related: rangiranje, susedni-redovi, group-by-i-agregati, podupit, baze-podataka, sortiranje, prefiksni-zbirovi
---
## Čemu služi

Običan `SELECT` vidi jedan po jedan red. Mnoga pitanja zavise i od drugih redova: koji je ovo po redu, koliko je veći od prethodnog, koliki je zbir do sada, koliki je deo ukupnog.

[GROUP BY](pojam:group-by-i-agregati) ume da sabere više redova, ali ih pri tome **spoji** u jedan, pa pojedinačni podaci nestanu. Prozorska funkcija računa nad više redova, a ništa ne spaja. Koliko redova uđe, toliko i izađe, svaki sa jednom kolonom više.

Svi primeri na ovoj strani rade nad tabelom prodaje:

| dan | radnja | iznos |
|---|---|---|
| 1 | A | 10 |
| 2 | A | 30 |
| 3 | B | 20 |
| 4 | A | 20 |
| 5 | B | 50 |

Grupisanje daje dva reda, po jedan za radnju:

```sql
SELECT radnja, SUM(iznos) AS ukupno
FROM Prodaja
GROUP BY radnja;
-- A 60
-- B 70
```

Prozor daje svih pet, i svaki uz sebe nosi zbir svoje radnje:

```sql
SELECT dan, radnja, iznos,
  SUM(iznos) OVER (PARTITION BY radnja) AS ukupno
FROM Prodaja
ORDER BY dan;
-- 1 A 10 60
-- 2 A 30 60
-- 3 B 20 70
-- 4 A 20 60
-- 5 B 50 70
```

Sada u istom redu stoje i iznos i zbir, pa se udeo dobija običnim deljenjem.

## Tri dela u zagradi

Sve što prozorsku funkciju razlikuje od obične piše u `OVER (...)`:

- `PARTITION BY` deli redove na grupe. Račun u svakoj grupi kreće iz početka, a druge grupe ne vidi. Bez njega je cela tabela jedna grupa.
- `ORDER BY` zadaje redosled **za računanje**. Bez njega pojmovi „prethodni“ i „do sada“ ne znače ništa.
- **Okvir** (`ROWS BETWEEN ...`) sužava grupu na deo oko trenutnog reda, na primer na poslednja tri.

Prazne zagrade, `OVER ()`, znače: gledaj sve redove, redosled nije važan.

## Kako radi

Baza redove uredi prvo po `PARTITION BY`, a unutar grupe po `ORDER BY`. Zatim kroz njih prođe jednom i usput pamti ono što funkciji treba: brojač, poslednju vrednost ili tekući zbir. Tekući zbir je isto što i [prefiksni zbirovi](pojam:prefiksni-zbirovi) nad nizom:

```niz
iznos po danu | [10] [30] [20] [20] [50]
zbir do sada | {10} {40} {60} {80} {130}
```

```sql
SELECT dan, iznos,
  SUM(iznos) OVER (ORDER BY dan) AS do_sada
FROM Prodaja
ORDER BY dan;
-- 1 10 10
-- 2 30 40
-- 3 20 60
-- 4 20 80
-- 5 50 130
```

Bez prozora isti zbir traži [podupit](pojam:podupit) koji za svaki red ponovo sabira sve pre njega. To je O(n²), a ovde je posle uređivanja dovoljan jedan prolaz.

## Koje funkcije postoje

| vrsta | funkcije | gde se vidi |
|---|---|---|
| redni broj i rang | `ROW_NUMBER`, `RANK`, `DENSE_RANK` | [Rangiranje](pojam:rangiranje) |
| vrednost iz drugog reda | `LAG`, `LEAD`, `FIRST_VALUE` | [Susedni redovi](pojam:susedni-redovi) |
| zbir, broj, prosek | `SUM`, `COUNT`, `AVG`, `MIN`, `MAX` | primeri iznad |

Korak po korak se rad prozora vidi u zadacima [Rank Scores](problem:0178#dense_rank) i [Consecutive Numbers](problem:0180#prozor).

## Zašto ne može u WHERE

Delovi upita se ne izvršavaju redom kojim su napisani. Logički redosled je: `FROM`, `WHERE`, `GROUP BY`, `HAVING`, **prozori**, `DISTINCT`, `ORDER BY`, `LIMIT`. Kad se izvršava `WHERE`, rang još ne postoji, pa ovo baza odbija:

```sql
-- GREŠKA
SELECT dan, RANK() OVER (ORDER BY iznos DESC) AS mesto
FROM Prodaja
WHERE RANK() OVER (ORDER BY iznos DESC) = 1;
```

Rešenje je da se prozor izračuna u unutrašnjem upitu, a uslov napiše spolja:

```sql
WITH poredjano AS (
  SELECT dan, RANK() OVER (ORDER BY iznos DESC) AS mesto
  FROM Prodaja
)
SELECT dan FROM poredjano WHERE mesto = 1;
-- 5
```

Iz istog razloga prozor vidi samo redove koji su **prošli** `WHERE`. Ako se unutra izbaci radnja B, rang se računa kao da ona ne postoji. To nekad jeste ono što treba, a nekad nije.

## Složenost

Glavni trošak je uređivanje, O(n log n), i mesto za uređene redove, O(n). Sam prolaz je O(n). Ako postoji indeks po istim kolonama, baza redove može da pročita već uređene i preskoči prvi deo. Da li će to uraditi, odlučuje ona, a pokazuje `EXPLAIN`.

Dve funkcije sa istim `OVER` dele uređivanje. Dve sa različitim ga obično traže svaka za sebe. To je razlika između rešenja [LEAD](problem:0180#prozor) i [ostrva](problem:0180#ostrva) u zadatku 180.

## Zamke

- **`ORDER BY` u prozoru ne uređuje izlaz.** Ako je redosled rezultata važan, na kraju upita mora da stoji još jedan `ORDER BY`.
- **Dodat `ORDER BY` menja zbir.** `SUM(iznos) OVER ()` je ukupan zbir, a `SUM(iznos) OVER (ORDER BY dan)` zbir do tog reda.
- **Jednaki redovi ulaze zajedno.** Uz `ORDER BY` bez navedenog okvira, „do sada“ obuhvata i sve redove jednake trenutnom:

```sql
SELECT dan, iznos,
  SUM(iznos) OVER (ORDER BY iznos) AS zajedno,
  SUM(iznos) OVER (
    ORDER BY iznos, dan
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS jedan_po_jedan
FROM Prodaja
ORDER BY iznos, dan;
-- 1 10  10  10
-- 3 20  50  30
-- 4 20  50  50
-- 2 30  80  80
-- 5 50 130 130
```

- **Stare baze.** MySQL ih ima od verzije 8, a SQLite od 3.25. U MySQL-u 5.7 ostaju [podupit po redu](problem:0178#podupit) i [spoj](problem:0178#spoj).

## Kada nije potrebna

Kad je potreban samo jedan broj za celu tabelu ili za svaku grupu, običan agregat je kraći i ne nosi sve redove sa sobom. Kad je potreban samo jedan red, na primer poslednji, `ORDER BY` sa `LIMIT 1` je jasniji.
