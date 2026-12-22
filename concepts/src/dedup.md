---
title: dedup
summary: Metoda na Vec koja od uzastopnih jednakih elemenata ostavlja samo prvi.
related: citanje-i-pisanje, retain, vec, hashset, sort-unstable-by-key, preskakanje-duplikata, chunk-by, grupisanje-uzastopnih
docs: Vec::dedup | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.dedup
docs: Vec::dedup_by_key | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.dedup_by_key
---
## Šta radi

`dedup` prolazi kroz `Vec` i uklanja svaki element koji je jednak onom neposredno pre njega. Od svake grupe ostaje prvi.

```niz
pre    | {1} (1) {2} {3} (3) (3)
posle  | 1 2 3
```

```rust
let mut nums = vec![1, 1, 2, 3, 3, 3];
nums.dedup();
assert_eq!(nums, [1, 2, 3]);
```

Niz se menja u mestu i skraćuje. Metoda ne vraća ništa, pa `let nums = nums.dedup();` daje praznu vrednost `()`, a ne niz.

## Samo uzastopni

Ime navodi na pomisao da uklanja **sve** duplikate. Ne uklanja: jednaki elementi koji nisu jedan do drugog ostaju.

```rust
let mut nums = vec![1, 2, 1, 1];
nums.dedup();
assert_eq!(nums, [1, 2, 1]);
```

Zato ide u paru sa sortiranjem. Posle njega su svi jednaki jedan do drugog:

```rust
let mut nums = vec![3, 1, 3, 2, 1];
nums.sort_unstable();
nums.dedup();
assert_eq!(nums, [1, 2, 3]);
```

## Kako radi

Unutra je postupak [čitanje i pisanje](pojam:citanje-i-pisanje): jedan indeks čita, a drugi upisuje ono što ostaje. Prolaz je jedan, a nova memorija se ne zauzima. Vreme je O(n).

To je zadatak [26. Remove Duplicates from Sorted Array](problem:0026#citanje_i_pisanje), napisan u biblioteci:

```rust
fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    nums.dedup();
    nums.len() as i32
}

let mut nums = vec![0, 0, 1, 1, 1, 2, 2, 3, 3, 4];
assert_eq!(remove_duplicates(&mut nums), 5);
```

Pošto uklonjene elemente zaista briše, radi i sa tekstovima i drugim tipovima koji poseduju memoriju. Ručna petlja sa `nums[write] = nums[read]` za njih ne bi mogla da se prevede.

## Kad je jednakost drugačija

`dedup_by_key` poredi ono što funkcija izvuče iz elementa, a `dedup_by` dobija oba elementa:

```rust
// Iz svake desetine ostaje prvi broj.
let mut nums = vec![10, 12, 19, 25, 31, 38];
nums.dedup_by_key(|x| *x / 10);
assert_eq!(nums, [10, 25, 31]);

// Razlika do 2 se računa kao isto.
let mut nums = vec![1, 2, 3, 9, 10];
nums.dedup_by(|a, b| *a - *b <= 2);
assert_eq!(nums, [1, 9]);
```

Kod `dedup_by` pazi na redosled. Prvi argument, `a`, jeste **kasniji** element, onaj koji će možda biti uklonjen. Drugi, `b`, jeste poslednji koji je ostao, a ne nužno susedni. U primeru se zato i 3 poredi sa 1, jer je 2 već uklonjeno.

## Sa čime se meša

| Cilj | Alat |
|---|---|
| uzastopni jednaki | `dedup` |
| svi jednaki, redosled nije bitan | `sort_unstable`, pa `dedup` |
| svi jednaki, redosled ostaje | `retain` uz [HashSet](pojam:hashset) viđenih |
| elementi po uslovu | [retain](pojam:retain) |

Treći red izgleda ovako:

```rust
use std::collections::HashSet;

let mut words = vec!["b", "a", "b", "c", "a"];
let mut seen = HashSet::new();
// insert vraća true samo prvi put.
words.retain(|word| seen.insert(*word));
assert_eq!(words, ["b", "a", "c"]);
```

## Ograničenja

- **Radi samo na `Vec`.** Isečak `&mut [T]` ne može da promeni dužinu, pa ovu metodu nema. Tada se piše petlja koja vraća novu dužinu.
- **Decimalni brojevi.** `f64` ume da se poredi na jednakost, pa `dedup` radi, ali `NaN` nije jednak ni samom sebi i nikad ne biva uklonjen.
- **Kapacitet ostaje.** Posle uklanjanja niz i dalje drži istu memoriju. Ako je to bitno, vraća je `shrink_to_fit`.
- **Nije rešenje kad se broje primerci.** U zadacima gde se ista vrednost sme upotrebiti onoliko puta koliko je ima, `dedup` gubi podatak. Vidi [Preskakanje duplikata](pojam:preskakanje-duplikata).
