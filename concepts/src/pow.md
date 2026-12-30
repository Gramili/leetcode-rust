---
title: pow
serbian: Stepenovanje celih brojeva
summary: Metoda koja ceo broj stepenuje celim izložiocem; brza je i tačna, ali rezultat lako izađe iz tipa.
related: brzo-stepenovanje, checked-mul, saturating-mul, f64, matematika, leading-zeros-i-ilog2, xor
docs: i32::pow | https://doc.rust-lang.org/std/primitive.i32.html#method.pow
docs: i32::checked_pow | https://doc.rust-lang.org/std/primitive.i32.html#method.checked_pow
docs: f64::powi | https://doc.rust-lang.org/std/primitive.f64.html#method.powi
docs: f64::powf | https://doc.rust-lang.org/std/primitive.f64.html#method.powf
---
## Šta radi

`a.pow(b)` je proizvod b brojeva a. Postoji na svim celobrojnim tipovima, a rezultat je istog tipa kao osnova.

```rust
assert_eq!(3_i32.pow(4), 81);
assert_eq!((-2_i32).pow(3), -8);
assert_eq!(10_u64.pow(12), 1_000_000_000_000);
```

Na nulti stepen je uvek 1, i kad je osnova nula. To je prazan proizvod: ništa još nije pomnoženo.

```rust
assert_eq!(7_i32.pow(0), 1);
assert_eq!(0_i32.pow(0), 1);
```

## Izložilac je uvek u32

Bez obzira na tip osnove, izložilac je `u32`. Zato se broj drugog tipa pretvara sa `as u32` ili `try_from`.

```rust
let base: i64 = 7;
let times: usize = 5;
assert_eq!(base.pow(times as u32), 16_807);
```

Negativan izložilac time nije ni moguć, što je u redu: 2⁻¹ nije ceo broj. Ali pretvaranje `-1_i32 as u32` ne javlja grešku, nego daje 4.294.967.295. Ako izložilac može da bude negativan, proveri ga pre pretvaranja.

## Znak ^ nije stepen

U Rustu je `^` [isključivo ili](pojam:xor) nad bitovima. Program se prevede bez upozorenja, a rezultat je sasvim drugi:

```rust
assert_eq!(2 ^ 3, 1); // 10 i 11 se razlikuju samo u poslednjem bitu
assert_eq!(2_i32.pow(3), 8);
```

## Osnova mora da ima poznat tip

Broj napisan bez tipa ne zna čiju metodu da pozove, pa ovo ne prolazi:

```rust,compile_fail
let x = 3.pow(4);
```

Rešenje je `3_i32.pow(4)`, ili promenljiva kojoj je tip napisan.

## Kad rezultat ne staje

Stepen raste brzo. Trojka na dvadeseti već ne staje u `i32`. Kao i kod množenja, razvojna verzija tada prekida program, a `--release` podrazumevano nastavi sa premotanim, pogrešnim brojem. Postoji ista porodica metoda kao kod [checked_mul](pojam:checked-mul):

```rust
assert_eq!(3_i32.checked_pow(19), Some(1_162_261_467));
assert_eq!(3_i32.checked_pow(20), None);
assert_eq!(3_i32.saturating_pow(20), i32::MAX);
assert_eq!(3_i64.pow(20), 3_486_784_401);
```

Pretvaranje rezultata u širi tip ne pomaže, jer je šteta tada već napravljena. Širi tip mora da ima **osnova**: `i64::from(a).pow(b)`, a ne `i64::from(a.pow(b))`.

## Koliko je brza

Ne množi b puta. Koristi [brzo stepenovanje](pojam:brzo-stepenovanje): osnova se kvadrira, a u rezultat ulaze samo stepeni za koje izložilac ima jedinicu u binarnom zapisu. Za izložilac b je to O(log b) krugova.

```niz
izložilac 18, bitovi | {1} 0 0 {1} 0
stepen uz taj bit | 3¹⁶ ~3⁸ ~3⁴ 3² ~3¹
```

Zato je 3¹⁸ = 3¹⁶ · 3². Za male izložioce, do desetak ili dvadeset, obična petlja sa množenjem ume da bude jednako brza. U zadatku [Integer Break](problem:0343#poredjenje) je izmereno oboje.

Za stepen dvojke ni to nije potrebno: `1 << k` je jedno [pomeranje](pojam:pomeranje-bitova).

## Može i pre pokretanja

`pow` je `const fn`, pa radi i u [konstanti](pojam:const). Ako rezultat ne staje, program se ni ne prevede, i greška ne može da prođe neopaženo.

```rust
const LARGEST: i32 = 3_i32.pow(19);
assert_eq!(LARGEST, 1_162_261_467);
```

## Decimalni brojevi

Tip [f64](pojam:f64) nema `pow`, nego dve metode:

| Metoda | Izložilac | Primer |
|---|---|---|
| `powi` | ceo, sme da bude negativan | `2_f64.powi(-1)` |
| `powf` | decimalan | `2_f64.powf(0.5)` |

```rust
assert_eq!(2_f64.powi(-1), 0.5);
assert!((2_f64.powf(0.5) - 1.414_213_56).abs() < 1e-8);
```

Ceo stepen ne treba računati preko njih. `f64` tačno čuva cele brojeve samo do 2⁵³, pa su veći rezultati zaokruženi:

```rust
let exact = 3_i64.pow(39);
assert_ne!(3_f64.powi(39) as i64, exact);
```

## Primer iz zadatka

U zadatku [Integer Break](problem:0343#trojke) se zna da je najbolja podela broja na trojke i jedan poslednji deo. Umesto petlje koja množi, piše se `3_i32.pow(threes as u32) * last`. Drugo rešenje istog zadatka [množi dva stepena](problem:0343#jednaki_delovi), po jedan za svaku od dve veličine dela.

## Na šta paziti

- **Zagrade oko negativne osnove.** Poziv metode ide pre minusa, pa je `-2_i32.pow(2)` jednako −4, a `(-2_i32).pow(2)` je 4.
- **Prekoračenje.** Ako izložilac dolazi spolja, koristi `checked_pow`.
- **Stepen po modulu.** `a.pow(b) % m` se prelije mnogo pre deljenja. Ostatak se uzima posle svakog množenja, kao na stranici [Fast exponentiation](pojam:brzo-stepenovanje).

```rust
assert_eq!(-2_i32.pow(2), -4);
assert_eq!((-2_i32).pow(2), 4);
```
