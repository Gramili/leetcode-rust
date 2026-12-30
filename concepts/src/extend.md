---
title: extend
summary: Dodaje u Vec sve iz iteratora ili isečka odjednom, umesto poziva push za svaki element.
related: push-i-pop, vec, isecak, with-capacity, rev, vec-insert, flat-map, partition, chain
docs: trait Extend | https://doc.rust-lang.org/std/iter/trait.Extend.html
docs: Vec::extend_from_slice | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.extend_from_slice
docs: Vec::extend_from_within | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.extend_from_within
docs: String::extend_from_within | https://doc.rust-lang.org/std/string/struct.String.html#method.extend_from_within
docs: Vec::append | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.append
---
## Šta radi

`extend` dobija bilo šta kroz šta se može proći i sve to doda na kraj:

```rust
let mut order = vec![1, 2];
order.extend([3, 4]);
order.extend(5..7);

assert_eq!(order, [1, 2, 3, 4, 5, 6]);
```

To je isto što i petlja sa [push](pojam:push-i-pop), samo kraće. Uz to `extend` unapred pita iterator koliko elemenata očekuje, pa memoriju obično proširi jednom.

## Dve metode, dva ulaza

| | `extend` | `extend_from_slice` |
|---|---|---|
| Prima | bilo koji iterator | [isečak](pojam:isecak) |
| Elementi | premeštaju se, ili se kopiraju brojevi iza `&` | kloniraju se |
| Kako radi | element po element, osim kad se zna da je izvor u komadu | ceo komad odjednom |

```rust
let row = vec![7, 8, 9, 10];
let mut order = Vec::new();

order.extend_from_slice(&row[1..3]); // deo reda, ulaz ostaje ceo
order.extend(row); // ceo red, ulaz se troši

assert_eq!(order, [8, 9, 7, 8, 9, 10]);
```

Za obične brojeve se komad prepiše kao blok memorije, i to je najbrži način da se mnogo brojeva doda u `Vec`.

## Na delu

U zadatku [Spiral Matrix](problem:0054#granice) su gornji i donji red u memoriji celi, a leva i desna kolona raštrkane po redovima. Zato se koriste obe metode:

```rust
let grid = vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]];
let mut order = Vec::new();

order.extend_from_slice(&grid[0]); // gornji red, odjednom
order.extend(grid[1..].iter().map(|row| row[2])); // desna kolona
order.extend(grid[2][..2].iter().rev()); // donji red, unazad

assert_eq!(order, [1, 2, 3, 6, 9, 8, 7]);
```

Poslednji red pokazuje zgodnu sitnicu: iterator daje `&i32`, a niz čuva `i32`, i ipak radi. Za tipove koji se kopiraju `extend` prima i reference, pa `copied()` nije potreban.

## extend, append ili collect

- **`append(&mut other)`** premesti sve iz drugog `Vec` i ostavi ga praznog. Njegova memorija ostaje za ponovnu upotrebu.
- **`collect`** pravi **nov** niz. Kad niz već postoji, `extend` štedi jedno zauzimanje.
- **`concat`** spaja više nizova u jedan nov.

```rust
let mut left = vec![1, 2];
let mut right = vec![3];
left.append(&mut right);

assert_eq!(left, [1, 2, 3]);
assert!(right.is_empty());
```

## Ne samo za Vec

`Extend` je osobina koju imaju skoro sve zbirke. `String` prima znakove ili tekstove, a `HashMap` parove:

```rust
use std::collections::HashMap;

let mut text = String::from("ab");
text.extend(['c', 'd']);
assert_eq!(text, "abcd");

let mut price = HashMap::from([("hleb", 80)]);
price.extend([("mleko", 130), ("hleb", 90)]); // postojeći ključ se prepiše
assert_eq!(price["hleb"], 90);
```

## Zamke

- **Vlasništvo.** `order.extend(row)` troši `row`. Ako ti još treba, piši `extend(&row)` ili `extend_from_slice(&row)`.
- **Dodavanje samog sebe.** `v.extend_from_slice(&v)` se ne prevodi, jer bi se isti niz u isto vreme i čitao i menjao. Za to postoji `extend_from_within`:

```rust
let mut beat = vec![1, 0];
beat.extend_from_within(..);
assert_eq!(beat, [1, 0, 1, 0]);
```

Isto ume i `String`, od Rusta 1.87. Rešenje [„Zajednički izlaz“ zadatka Decode String](problem:0394#izlaz) tako ponavlja kraj teksta na mestu, bez posebnog komada sa strane.

- **Beskonačan iterator.** `extend(1..)` se nikad ne završi. Pre toga mora da dođe [take](pojam:take).
- **Veličina se ne zna uvek.** Posle `filter` iterator ne zna koliko će elemenata ostati, pa se memorija širi usput. Kad ti znaš gornju granicu, rezerviši je sa [with_capacity](pojam:with-capacity).

## Složenost

O(k) za k dodatih elemenata, uz povremeno širenje memorije. Ukupno je to isto kao k poziva `push`, ali sa manje provera.
