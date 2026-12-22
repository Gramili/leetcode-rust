---
title: max_by_key
summary: Nalazi element kod kog je izračunati ključ najveći, i vraća sam element, a ne ključ.
related: ordering, sort-unstable-by-key, reverse, enumerate, rposition, prefiksni-maksimumi
docs: Iterator::max_by_key | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.max_by_key
docs: Iterator::min_by_key | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.min_by_key
---
## Šta radi

`max()` poredi same elemente. `max_by_key` za svaki element izračuna **ključ**, poredi ključeve, a vraća element:

```rust
let words = ["tri", "jedanaest", "pet"];
let longest = words.iter().max_by_key(|word| word.len());
assert_eq!(longest, Some(&"jedanaest"));
```

Rezultat je `Option`, jer prazan niz nema najveći element.

## Gde je najveći, a ne koliki je

Česta potreba je **mesto** najvećeg broja. Tada se prolazi kroz mesta, a ključ je vrednost na mestu:

```rust
let height = [0, 3, 1, 4, 2];
let highest = (0..height.len()).max_by_key(|&i| height[i]);
assert_eq!(highest, Some(3));
```

Tako izabrano rešenje za [Trapping Rain Water](problem:0042#ka_najvisem) nalazi najviši stub. Isto može i preko [enumerate](pojam:enumerate), uz raspakivanje para:

```rust
let height = [0, 3, 1, 4, 2];
let highest = height
    .iter()
    .enumerate()
    .max_by_key(|&(_, &h)| h)
    .map(|(i, _)| i);
assert_eq!(highest, Some(3));
```

## Kad ih je više jednakih

Pravilo nije isto za najveći i najmanji:

- `max_by_key` vraća **poslednji** od jednakih;
- `min_by_key` vraća **prvi**.

```rust
let numbers = [5, 9, 2, 9, 2];
let places = 0..numbers.len();
assert_eq!(places.clone().max_by_key(|&i| numbers[i]), Some(3));
assert_eq!(places.min_by_key(|&i| numbers[i]), Some(2));
```

Ako treba prvi najveći, ključ može da se obrne sa [Reverse](pojam:reverse), pa da se traži najmanji:

```rust
use std::cmp::Reverse;

let numbers = [5, 9, 2, 9, 2];
let first = (0..numbers.len()).min_by_key(|&i| Reverse(numbers[i]));
assert_eq!(first, Some(1));
```

## Ključ od više delova

Parovi se porede redom, prvo po prvom delu, pa po drugom. Najduža reč, a od jednako dugih ona koja je poslednja po abecedi:

```rust
let words = ["mart", "maj", "juni", "april", "avgust", "oktobar", "decembar"];
let best = words.iter().max_by_key(|word| (word.len(), **word));
assert_eq!(best, Some(&"decembar"));
```

## Složenost

Jedan prolaz, O(n). Ključ se za svaki element izračuna jednom, i pamti se samo najbolji do sada.

Sortiranje pa uzimanje poslednjeg bi dalo isti rezultat za O(n log n). Kad je potreban samo jedan element, sortiranje je suvišno. Kad treba nekoliko najvećih, pomaže [BinaryHeap](pojam:binaryheap).

## Na šta paziti

- **Decimalni brojevi ne mogu da budu ključ.** `f64` nema potpun poredak, zbog vrednosti NaN. Za njih postoji `max_by` sa `f64::total_cmp`:

```rust
let values = [2.5, 7.25, -1.0];
let top = values.iter().copied().max_by(f64::total_cmp);
assert_eq!(top, Some(7.25));
```

- **Vraća se element, a ne ključ.** Ako su potrebna oba, ključ se izračuna ponovo, ili se `map` napravi pre toga.
- **Ključ ne može da pozajmljuje iz elementa** koji iterator daje u vlasništvo. Prevodilac tada javlja grešku o životnom veku. Rešenje je prolaz kroz reference, ili `max_by` sa poređenjem dva elementa.
- **Nije uvek najbrže.** Za najveću vrednost, bez mesta, `max()` prevodilac ume da prevede tako da poredi više brojeva odjednom. Sa ključem i mestom to obično ne uspeva.
