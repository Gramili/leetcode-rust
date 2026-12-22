---
title: checked_mul
summary: Računska operacija koja umesto pogrešnog broja vraća None kad rezultat ne staje u tip.
related: saturating-mul, cifra-po-cifra, matematika, min-max, faktorijel, checked-add-signed, wrapping-add, overflowing-add
docs: i32::checked_mul | https://doc.rust-lang.org/std/primitive.i32.html#method.checked_mul
docs: i32::checked_add | https://doc.rust-lang.org/std/primitive.i32.html#method.checked_add
docs: Prekoračenje celih brojeva (knjiga) | https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow
---
## Šta radi

Svaki celobrojni tip ima granice. Kad rezultat pređe preko njih, nastaje **prekoračenje**. `checked_mul` množi i odmah proverava: ako proizvod staje, vraća `Some`, a ako ne staje, `None`.

```rust
let a: i32 = 50_000;

assert_eq!(a.checked_mul(40_000), Some(2_000_000_000));
assert_eq!(a.checked_mul(50_000), None); // 2,5 milijardi ne staje u i32
```

Pogrešna vrednost se ne pojavljuje, pa ne može ni da se upotrebi. Do broja se dolazi samo kroz `Option`, i kompajler ne dozvoljava da se provera zaboravi.

## Šta radi običan znak *

| Situacija | Šta se desi |
|---|---|
| Razvojna verzija (`cargo run`, `cargo test`) | Program se prekida sa porukom |
| `--release` | Vrednost se podrazumevano premota i program nastavlja |

Premotavanje je opasnije, jer se ne vidi. Dobije se broj koji izgleda sasvim obično. Zato greška može da prođe kroz sve probe, a pojavi se tek sa većim podacima.

## Cela porodica

Ista četiri ponašanja postoje za sabiranje, oduzimanje i množenje:

| Početak naziva | Kad rezultat ne staje |
|---|---|
| `checked_` | Vraća `None` |
| `saturating_` | Ostaje na granici tipa |
| `wrapping_` | Premotava, namerno |
| `overflowing_` | Vraća premotanu vrednost i `true` |

```rust
let max = i32::MAX;

assert_eq!(max.checked_add(1), None);
assert_eq!(max.saturating_add(1), i32::MAX);
assert_eq!(max.wrapping_add(1), i32::MIN);
assert_eq!(max.overflowing_add(1), (i32::MIN, true));
```

Verzija sa zasićenjem ima svoju stranicu: [saturating_mul](pojam:saturating-mul).

## Više koraka zaredom

Račun obično ima više operacija, a svaka može da prekorači. Povezuju se sa `and_then`: sledeći korak se izvrši samo ako je prethodni uspeo.

```rust
fn push_digit(value: i32, digit: i32) -> Option<i32> {
    value
        .checked_mul(10)
        .and_then(|shifted| shifted.checked_add(digit))
}

assert_eq!(push_digit(94, 2), Some(942));
assert_eq!(push_digit(214_748_364, 8), None);
```

U funkciji koja i sama vraća `Option` isto može kraće, sa znakom `?`. On kod `None` odmah izlazi iz funkcije:

```rust
fn push_digit(value: i32, digit: i32) -> Option<i32> {
    value.checked_mul(10)?.checked_add(digit)
}

assert_eq!(push_digit(94, 2), Some(942));
assert_eq!(push_digit(214_748_364, 8), None);
```

## Primer iz zadatka

U zadatku [Reverse Integer](problem:0007#provera) rezultat raste cifru po cifru, a ako ne staje, vraća se nula. Za broj 1534236469 prvih devet cifara prolazi, a deseti korak ne:

```niz
result posle devet cifara | 9 6 4 6 3 2 4 3 5
· 10 ne staje | (9) 6 4 6 3 2 4 3 5 0
najveći i32 | (2) 1 4 7 4 8 3 6 4 7
```

## Donja granica i druge operacije

Provera radi na obe strane, bez posebnog koda za negativne brojeve:

```rust
assert_eq!((-50_000_i32).checked_mul(50_000), None);

// Kod tipa bez znaka je česta granica nula.
let empty: Vec<i32> = vec![];
assert_eq!(empty.len().checked_sub(1), None);

// Deljenje nulom je isto None, umesto prekida programa.
assert_eq!(7_i32.checked_div(0), None);
```

Dve operacije nad `i32::MIN` umeju da iznenade, jer 2.147.483.648 ne staje u `i32`:

```rust
assert_eq!(i32::MIN.checked_abs(), None);
assert_eq!(i32::MIN.checked_neg(), None);
```

## Na šta paziti

- **Proveri svaki korak.** Ako se množi sa `*`, a tek sabira sa `checked_add`, provera stiže prekasno.
- **Veći tip je često jednostavniji.** Ako rezultat sigurno staje u `i64`, računaj tamo i proveri jednom, na kraju, sa `i32::try_from`.
- **None nije nula.** `unwrap_or(0)` ima smisla samo ako zadatak nulu zaista traži, jer se posle toga prava nula i prekoračenje više ne razlikuju.
