---
title: unsigned_abs
summary: Apsolutna vrednost celog broja kao tip bez znaka, ispravna i za najmanji mogući broj.
related: abs-diff, min-max, i64-from, operacije-nad-bitovima, matematika, checked-mul, oznaka-u-znaku, try-from, brzo-stepenovanje, checked-add-signed, wrapping-neg
docs: i32::unsigned_abs | https://doc.rust-lang.org/std/primitive.i32.html#method.unsigned_abs
docs: i32::checked_abs | https://doc.rust-lang.org/std/primitive.i32.html#method.checked_abs
docs: i32::wrapping_neg | https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_neg
---
## Problem

Tip `i32` ide od −2147483648 do 2147483647. Negativnih brojeva ima jedan više, pa najmanji nema svoj pozitivan par. Apsolutna vrednost za njega ne može da stane u isti tip:

```rust
assert_eq!((-5_i32).checked_abs(), Some(5));
assert_eq!(i32::MIN.checked_abs(), None);
```

Obično `abs()` na tom broju u probnom režimu prekida program. U konačnom izdanju tiho vraća isti, negativan broj, što je gore: račun se nastavlja sa pogrešnom vrednošću.

## Rešenje

`unsigned_abs` vraća tip bez znaka iste širine. U `u32` staje do 4294967295, pa ima mesta za svaku apsolutnu vrednost:

```rust
assert_eq!((-5_i32).unsigned_abs(), 5_u32);
assert_eq!(5_i32.unsigned_abs(), 5_u32);
assert_eq!(i32::MIN.unsigned_abs(), 2_147_483_648);
```

Nema greške, nema posebnog slučaja i nema prelaska na širi tip. Važi za sve označene tipove: `i64` daje `u64`, a `isize` daje `usize`.

## Primena: račun bez znaka

Čest obrazac je da se znak odvoji, posao uradi bez njega, pa se znak vrati. Tako rade sva rešenja zadatka [29. Divide Two Integers](problem:0029#bit_po_bit):

```rust
let (dividend, divisor) = (i32::MIN, 2_i32);

let negative = (dividend < 0) != (divisor < 0);
let (a, b) = (dividend.unsigned_abs(), divisor.unsigned_abs());

assert!(negative);
assert_eq!((a, b), (2_147_483_648, 2));
```

Izraz `(x < 0) != (y < 0)` je tačan kad su znaci različiti. Nula se računa kao nenegativna, a to ovde ne smeta, jer je minus nula opet nula.

## Povratak u označen tip

Nazad je teže, jer `u32` ima brojeve koji u `i32` ne staju. `try_from` to proverava i vraća `Result`:

```rust
assert_eq!(i32::try_from(14_u32), Ok(14));
assert!(i32::try_from(2_147_483_648_u32).is_err());

// Ako ne staje, uzmi najveći koji staje.
let clamped = i32::try_from(2_147_483_648_u32).unwrap_or(i32::MAX);
assert_eq!(clamped, i32::MAX);
```

Kad treba dodati minus, zamka je isti onaj usamljeni broj. −2147483648 postoji, ali se do njega ne može doći preko pozitivnog. Pomaže `wrapping_neg`:

```rust
let restore = |magnitude: u32| (magnitude as i32).wrapping_neg();

assert_eq!(restore(14), -14);
assert_eq!(restore(0), 0);
assert_eq!(restore(2_147_483_648), i32::MIN);
```

U poslednjem redu `as i32` iste bitove pročita kao −2147483648, a `wrapping_neg` taj broj ostavlja kakav jeste. To važi samo dok je vrednost najviše 2147483648. Za veće bi `as` promenio znak, i rezultat bi bio besmislen.

## Srodne metode

| Metoda | Vraća | Za `i32::MIN` |
|---|---|---|
| `abs()` | `i32` | prekid, ili pogrešan broj |
| `checked_abs()` | `Option<i32>` | `None` |
| `saturating_abs()` | `i32` | `i32::MAX`, dakle približno |
| `wrapping_abs()` | `i32` | `i32::MIN`, i dalje negativan |
| `unsigned_abs()` | `u32` | tačna vrednost |

Za razliku dva broja postoji [abs_diff](pojam:abs-diff), koji takođe vraća tip bez znaka.

## Na šta paziti

Posle prelaska na tip bez znaka oduzimanje ne sme da ode ispod nule. `a - b` za `a < b` u probnom režimu prekida program, pa se prvo poredi, a onda oduzima:

```rust
let (a, b) = (3_u32, 5_u32);
assert_eq!(a.checked_sub(b), None);
```

Ako se apsolutna vrednost dalje koristi sa označenim brojevima, tipovi se ne poklapaju:

```rust,compile_fail
let x: i32 = 10 - (-5_i32).unsigned_abs();
```

Tada je, ako se zna da `i32::MIN` ne može da se pojavi, obično `abs()` jednostavnije. Druga mogućnost je prelazak na širi tip, opisan na stranici [i64::from](pojam:i64-from).

U zadatku [Pow(x, n)](problem:0050#kvadriranje) izložilac sme da bude i `i32::MIN`, pa se i tamo radi sa `unsigned_abs`.
