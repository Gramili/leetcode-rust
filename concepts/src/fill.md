---
title: fill
summary: Upisuje istu vrednost u ceo isečak, jednim pozivom umesto petlje.
related: isecak, vec, izmena-u-mestu, rotate-left-i-rotate-right, clone, resize
docs: slice::fill | https://doc.rust-lang.org/std/primitive.slice.html#method.fill
docs: slice::fill_with | https://doc.rust-lang.org/std/primitive.slice.html#method.fill_with
docs: slice::copy_from_slice | https://doc.rust-lang.org/std/primitive.slice.html#method.copy_from_slice
---
## Šta radi

`fill` upisuje zadatu vrednost u svaki element [isečka](pojam:isecak). Dužina se ne menja:

```rust
let mut digits = [4, 1, 9, 9];
digits.fill(0);
assert_eq!(digits, [0, 0, 0, 0]);
```

Pošto radi nad isečkom, može i nad delom niza:

```rust
let mut digits = vec![4, 1, 9, 9];
digits[2..].fill(0);
assert_eq!(digits, [4, 1, 0, 0]);
```

```niz
pre | 4 1 (9) (9)
posle fill nad [2..] | 4 1 {0} {0}
```

## Prazan isečak

Opseg koji počinje tačno na kraju niza je ispravan i prazan, pa `fill` tada ne radi ništa. Zato „sve iza i-tog mesta“ ne traži poseban slučaj za poslednje mesto:

```rust
let mut digits = vec![1, 2, 3];
let i = 2; // poslednje mesto
digits[i + 1..].fill(0);
assert_eq!(digits, [1, 2, 3]);
```

Na ovome počiva rešenje zadatka [Plus One](problem:0066#nije_devetka): cifra i poraste, a devetke iza nje postanu nule.

## Zašto ne petlja

Isto bi uradilo i ovo:

```rust
let mut digits = vec![4, 1, 9, 9];
for digit in &mut digits[2..] {
    *digit = 0;
}
assert_eq!(digits, [4, 1, 0, 0]);
```

Za brojeve kompajler obično od oba oblika napravi isti, brz kod. Prednost je u čitanju: `fill` kaže *šta* se dešava, a petlja *kako*.

## Kopiranje iz drugog isečka

Kad se ne upisuje ista vrednost, nego sadržaj drugog isečka, služi `copy_from_slice`:

```rust
let mut block = [b'0'; 8];
let digits = b"101";
block[8 - digits.len()..].copy_from_slice(digits);
assert_eq!(&block, b"00000101");
```

Tako se kratak broj dopuni nulama sleva. Dužine moraju da budu **jednake**, inače se program prekida:

```rust
let result = std::panic::catch_unwind(|| {
    let mut block = [0; 8];
    block.copy_from_slice(&[1, 2, 3]);
});
assert!(result.is_err());
```

Primer iz zadatka: [Add Binary](problem:0067#blokovi), gde se poslednji deo kraćeg broja dopunjuje do osam cifara.

## Kad vrednost nije jednostavna

`fill` traži da tip ima [clone](pojam:clone). Svaki element dobija svoju kopiju, pa kasnija promena jednog ne utiče na druge:

```rust
let mut rows = vec![vec![1], vec![2], vec![3]];
rows.fill(vec![]);
rows[0].push(7);
assert_eq!(rows, [vec![7], vec![], vec![]]);
```

Ako vrednost treba svaki put izračunati, postoji `fill_with`, koji za svako mesto poziva funkciju:

```rust
let mut next = 0;
let mut ids = [0; 4];
ids.fill_with(|| {
    next += 10;
    next
});
assert_eq!(ids, [10, 20, 30, 40]);
```

## Nov niz ili stari

`vec![0; n]` pravi nov niz nula, a `fill(0)` čisti postojeći. Kad isti pomoćni niz treba u svakom krugu petlje, `fill` štedi zauzimanje memorije:

```rust
let mut seen = vec![false; 5];
for group in [[1, 3], [0, 4]] {
    seen.fill(false); // isti niz, ispočetka
    for i in group {
        seen[i] = true;
    }
}
assert_eq!(seen, [true, false, false, false, true]);
```

## Na šta paziti

- **`fill` ne produžava niz.** Nad praznim `Vec` ne radi ništa, i kad ima dovoljno zauzetog mesta. Za produžavanje služi [resize](pojam:resize):

```rust
let mut v: Vec<i32> = Vec::with_capacity(10);
v.fill(5);
assert!(v.is_empty());
v.resize(3, 5);
assert_eq!(v, [5, 5, 5]);
```

- **Opseg iza kraja** prekida program: `v[4..]` nad nizom od tri elementa nije prazan isečak, nego greška.

## Cena

Vreme je O(n) po dužini isečka, a dodatne memorije nema.
