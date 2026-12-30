---
title: BTreeSet
summary: Skup iz standardne biblioteke koji drži vrednosti uređeno; upit po opsegu i najbliži sused traju O(log n), a ne O(n).
related: btreemap, hashset, sortiranje, binarna-pretraga, klizni-prozor, kante-po-vrednosti, binarno-stablo-pretrage, uravnotezeno-stablo
---
## Šta je

`BTreeSet<T>` čuva vrednosti bez ponavljanja, ali uređene. Iznutra je to uravnoteženo stablo (B-stablo sa više ključeva po čvoru), pa svako umetanje, brisanje i pretraga traju O(log n).

```rust
use std::collections::BTreeSet;

let mut set = BTreeSet::new();
set.insert(9);
set.insert(3);
set.insert(7);

// Vrednosti su uvek uređene, bez ikakvog sortiranja.
assert_eq!(set.iter().copied().collect::<Vec<_>>(), vec![3, 7, 9]);
```

## Upit po opsegu

Ono što heš skup ne može da uradi jeftino jeste pitanje „ima li vrednosti između a i b?“. Sa `range` se to radi u O(log n) do prve vrednosti u opsegu:

```rust
use std::collections::BTreeSet;

let set: BTreeSet<i64> = [3, 7, 9].into_iter().collect();

// Da li postoji vrednost u [6, 8]?
assert_eq!(set.range(6..=8).next(), Some(&7));
// Da li postoji vrednost u [10, 12]?
assert_eq!(set.range(10..=12).next(), None);
```

Upit `range(x − t..=x + t).next().is_some()` je tačno ono što treba za „da li postoji broj blizu x“, kao u zadatku [Contains Duplicate III](problem:0220#uredjen_skup). Isto traženje bez gornje granice, `range(s − k..).next()`, daje najmanji raniji zbir koji je dovoljno velik, u zadatku [Max Sum of Rectangle No Larger Than K](problem:0363#uredjen_skup).

## Kad je prozor u pitanju

Klizni prozor sa uređenim skupom drži poslednjih k vrednosti. Za svaki novi broj se proverava upit po opsegu, pa se upisuje, a najstariji izlazi. Svaki položaj košta O(log k), a memorija je O(k).

Važno pravilo: u skupu nema duplikata. Ako je vrednost već tu, skup je ne upisuje ponovo, pa brisanje po vrednosti može da obriše pogrešan položaj. U istom zadatku to nikad ne nastaje, jer bi jednaka vrednost već dala pogodak u upitu.

## Složenost i izbor

| Operacija | BTreeSet | HashSet |
|---|---|---|
| upis, brisanje, provera | O(log n) | O(1) u proseku |
| upit po opsegu | O(log n) | nije podržan |
| najmanji ili najveći | O(log n) | nije podržan |
| najgori slučaj | O(log n) | O(n) za jednu operaciju |

Kad je potreban samo odgovor da/ne na jednakost, heš skup je brži. Kad treba opseg, najbliži sused ili uređen redosled, `BTreeSet` je jedini standardni izbor, i njegov najgori slučaj je siguran.

## Zamke

- **Vrednosti moraju imati `Ord`.** Brojevi i stringovi ga imaju; struktura sa realnim brojevima (`f64`) nema, jer NaN nije uređen.
- **`iter()` je uređen, ali `HashSet` nije.** Ne oslanjaj se na redosled heš skupa.
- **Opseg sa nepravilnim granicama.** `range(5..3)` panikuje; proveri da je donja granica manja ili jednaka gornjoj.
