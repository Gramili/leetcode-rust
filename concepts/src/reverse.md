---
title: Reverse
summary: Omotač koji obrće poređenje, pa sortiranje i hip rade od najvećeg ka najmanjem.
related: sort-unstable-by-key, ordering, sortiranje, binaryheap, swap-i-reverse
docs: std::cmp::Reverse | https://doc.rust-lang.org/std/cmp/struct.Reverse.html
---
## Šta radi

`Reverse` ne menja vrednost, nego samo to kako se ona poredi. Što je inače manje, u njemu je veće.

```rust
use std::cmp::Reverse;

assert!(3 < 8);
assert!(Reverse(3) > Reverse(8));
assert_eq!(Reverse(8).0, 8); // vrednost je i dalje tu, u polju .0
```

U memoriji je to ista vrednost bez ikakvog dodatka. Omotač postoji samo dok se program prevodi.

## Opadajuće sortiranje

Metode za sortiranje uvek ređaju rastuće. Ako je ključ umotan u `Reverse`, rastuće po ključu znači opadajuće po vrednosti:

```rust
use std::cmp::Reverse;

let mut heights = vec![6, 8, 2, 5];
heights.sort_unstable_by_key(|&h| Reverse(h));
assert_eq!(heights, [8, 6, 5, 2]);
```

U zadatku [Container With Most Water](problem:0011#od_najvise) se tako sortiraju **položaji** linija, po visini:

```niz
height | 1:0 8:1 6:2 2:3
order | [1] [2] [3] [0]
```

```rust
use std::cmp::Reverse;

let height = [1, 8, 6, 2];
let mut order: Vec<usize> = (0..height.len()).collect();
order.sort_unstable_by_key(|&i| Reverse(height[i]));
assert_eq!(order, [1, 2, 3, 0]);
```

## Jedan ključ opada, a drugi raste

Ovde je `Reverse` najkorisniji. Ključ je torka, a umota se samo onaj deo koji treba da opada:

```rust
use std::cmp::Reverse;

let mut results = vec![("Iva", 70), ("Vuk", 95), ("Ana", 70)];
// Više poena prvo, a kod istih poena po abecedi.
results.sort_unstable_by_key(|&(name, points)| (Reverse(points), name));
assert_eq!(results, [("Vuk", 95), ("Ana", 70), ("Iva", 70)]);
```

Obrtanje celog niza posle sortiranja to ne bi dalo, jer bi i imena išla unazad.

## Najmanji sa vrha hipa

[BinaryHeap](pojam:binaryheap) sa vrha uvek daje najveći element. Kad treba najmanji, elementi se umotaju:

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

let mut heap = BinaryHeap::from([Reverse(5), Reverse(2), Reverse(9)]);
assert_eq!(heap.pop(), Some(Reverse(2)));

// Vrednost se vadi oblikom Reverse(x).
if let Some(Reverse(next)) = heap.pop() {
    assert_eq!(next, 5);
}
```

## Zašto ne minus

Za brojeve često radi i `-h` kao ključ, ali ima dve rupe. Najmanji `i32` nema svoj pozitivan par, pa negacija prekoračuje. Za tipove bez znaka i za tekst minus ne postoji.

```rust
use std::cmp::Reverse;

assert_eq!(i32::MIN.checked_neg(), None);

let mut words = vec!["rak", "zec", "jež"];
words.sort_unstable_by_key(|&w| Reverse(w));
assert_eq!(words, ["zec", "rak", "jež"]);
```

## Srodno

- `a.cmp(&b).reverse()` obrće jedan rezultat poređenja. Vidi [Ordering](pojam:ordering).
- `sort_unstable_by(|a, b| b.cmp(a))` daje isti redosled kao `Reverse`. Kraće je, ali je zamenu `a` i `b` lako prevideti.
- `rev()` nema veze sa poređenjem: obilazi elemente od kraja. Vidi [rev](pojam:rev).

## Na šta paziti

**Omotač mora da se skine pre računanja.** `Reverse(3) + 1` se ne prevodi. Broj je u polju `.0`.

**Dvostruko obrtanje.** Ako je ključ već u `Reverse`, a posle se pozove i `reverse()`, dobija se polazni redosled.

Tako se bira najmanji čvor kod [spajanja k lista](problem:0023#hip).
