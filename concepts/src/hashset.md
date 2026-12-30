---
title: HashSet
summary: Skup bez ponavljanja, koji u proseku u O(1) odgovara na pitanje „da li je ovo već viđeno?“.
related: hashmap, presek-skupova, hes-tabela, klizni-prozor, direktno-adresiranje, preskakanje-duplikata, bitmaska
---
## Šta je

`HashSet<T>` čuva vrednosti bez ponavljanja i bez redosleda. Iznutra je to [heš tabela](pojam:hes-tabela) u kojoj postoje samo ključevi, a vrednosti nema. Služi kad je bitno jedino da li je nešto prisutno, a ne i podatak uz to.

```rust
use std::collections::HashSet;

let mut seen = HashSet::new();
assert!(seen.insert(7));  // nov element
assert!(seen.insert(3));
assert!(!seen.insert(7)); // već postoji, ništa se ne menja

assert_eq!(seen.len(), 2);
assert!(seen.contains(&3));
assert!(!seen.contains(&99));
```

## insert je i provera

`insert` vraća `true` ako element ranije nije postojao. Zato za pitanje „da li se nešto ponavlja?“ nije potrebno prvo pitati, pa upisati:

```rust
use std::collections::HashSet;

fn has_duplicate(numbers: &[i32]) -> bool {
    let mut seen = HashSet::new();
    !numbers.iter().all(|x| seen.insert(x))
}

assert!(has_duplicate(&[3, 8, 11, 8]));
assert!(!has_duplicate(&[3, 8, 11]));
```

`all` staje na prvom `false`, pa se ostatak niza i ne gleda. Na isti način unutrašnja petlja staje u [gruboj sili za Longest Substring](problem:0003#gruba_sila).

## Pravljenje od niza

`collect` ume da napravi skup, i ponavljanja pritom nestaju:

```rust
use std::collections::HashSet;

let letters: HashSet<char> = "banana".chars().collect();
assert_eq!(letters.len(), 3); // a, b, n

let small = HashSet::from([2, 4, 6]);
assert!(small.contains(&4));
```

## Operacije nad dva skupa

```rust
use std::collections::HashSet;

let a = HashSet::from([1, 2, 3]);
let b = HashSet::from([2, 3, 4]);

// Rezultati su iteratori sa referencama; redosled nije određen.
let mut common: Vec<i32> = a.intersection(&b).copied().collect();
common.sort();
assert_eq!(common, [2, 3]);

assert_eq!(a.union(&b).count(), 4);
assert_eq!(a.difference(&b).count(), 1); // samo broj 1
assert!(HashSet::from([2]).is_subset(&a));
```

Kada je presek bolje računati drugačije, i šta kad su ponavljanja važna: [Set intersection](pojam:presek-skupova).

## Uklanjanje

`remove` vraća `true` ako je element postojao. Uz `insert` i `contains` je to sve što je potrebno da skup prati šta je trenutno u kliznom prozoru:

```rust
use std::collections::HashSet;

let mut window = HashSet::from(['a', 'b', 'c']);
assert!(window.remove(&'a'));
assert!(!window.remove(&'x'));
assert_eq!(window.len(), 2);
```

## Kada ima boljeg izbora

| Potreba | Izbor |
|---|---|
| Uz element ide i podatak, na primer njegov položaj | `HashMap` |
| Elementi moraju da budu uređeni | `BTreeSet` |
| Elementi su mali celi brojevi ili slova | Niz logičkih vrednosti |
| Elemenata je samo nekoliko | `Vec` i `contains` |

Treći slučaj je čest u zadacima sa tekstom. Objašnjen je na stranici [direktno adresiranje](pojam:direktno-adresiranje).

Stalno vreme po pitanju nije isto što i malo vreme: svako pitanje računa heš i skače na nasumično mesto u memoriji. U zadatku [Longest Consecutive Sequence](problem:0128#pocetci) skup sa poznatim trikom (niz se broji samo od broja čiji prethodnik ne postoji, pa se svaki niz broji jednom) ima O(n), a ipak je u merenju nekoliko puta sporiji od uređivanja niza.

## Na šta paziti

- **Redosled prolaska nije određen** i može da bude drugačiji pri svakom pokretanju. Ako rezultat zavisi od redosleda, prvo ga sortiraj.
- **Tip mora da ima `Eq` i `Hash`.** Brojevi, znakovi, `String` i torke od njih to imaju, a `f64` nema.
- **Skup ne broji.** Ako se isti element doda dvaput i jednom ukloni, više ga nema. Za brojanje je potreban `HashMap`.
