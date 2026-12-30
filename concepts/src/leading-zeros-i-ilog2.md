---
title: leading_zeros and ilog2
summary: Koliko binarnih cifara ima broj i gde mu je najviši bit, obično jednom instrukcijom.
related: trailing-zeros-i-count-ones, xor, pomeranje-bitova, operacije-nad-bitovima, brzo-stepenovanje, njutnova-metoda, stepenovanje-matrice
docs: u32::ilog2 | https://doc.rust-lang.org/std/primitive.u32.html#method.ilog2
docs: u32::checked_ilog2 | https://doc.rust-lang.org/std/primitive.u32.html#method.checked_ilog2
docs: u32::leading_zeros | https://doc.rust-lang.org/std/primitive.u32.html#method.leading_zeros
---
## Šta rade

- `x.ilog2()` je položaj najviše jedinice, odnosno logaritam za osnovu 2 zaokružen naniže;
- `x.leading_zeros()` je broj nula ispred nje, do pune širine tipa.

```niz
99 kao u8 | 0 {1}:6 1:5 0:4 0:3 0:2 1:1 1:0
```

Ispod svake cifre je njen položaj. Najviša jedinica je na mestu 6, jer je 2⁶ = 64 najveći stepen dvojke koji nije veći od 99. Ispred nje je jedna nula:

```rust
let x = 99_u8;
assert_eq!(x.ilog2(), 6);
assert_eq!(x.leading_zeros(), 1);

// Isti broj u širem tipu ima više nula ispred, a logaritam je isti.
assert_eq!(99_u32.leading_zeros(), 25);
assert_eq!(99_u32.ilog2(), 6);
```

Oba vraćaju `u32`, ma kog tipa broj bio. Za pozitivan `u32` važi `x.ilog2() == 31 - x.leading_zeros()`.

## Koliko binarnih cifara ima broj

To je jedan više od položaja najvišeg bita. Verzija sa `leading_zeros` radi i za nulu:

```rust
fn digits(x: u32) -> u32 {
    32 - x.leading_zeros()
}

assert_eq!(digits(99), 7);
assert_eq!(digits(64), 7);
assert_eq!(digits(63), 6);
assert_eq!(digits(1), 1);
assert_eq!(digits(0), 0);
```

## Nula

Logaritam nule ne postoji, i `ilog2` tada **prekida program**. `leading_zeros` nema taj problem, jer nula jednostavno ima sve nule:

```rust
assert_eq!(0_u32.leading_zeros(), 32);
assert_eq!(0_u32.checked_ilog2(), None);
assert_eq!(8_u32.checked_ilog2(), Some(3));

assert!(std::panic::catch_unwind(|| std::hint::black_box(0_u32).ilog2()).is_err());
```

Isto važi i za negativne brojeve kod tipova sa znakom: `ilog2` prekida program, `checked_ilog2` vraća `None`. Metod `leading_zeros` za njih vraća 0, jer je najviši bit baš onaj za znak.

## Prolaz od najvišeg bita

Kad se bitovi čitaju redom od najvišeg, prvo treba znati gde početi:

```rust
let n = 13_u32;
let bits: Vec<u32> = (0..=n.ilog2()).rev().map(|place| n >> place & 1).collect();
assert_eq!(bits, [1, 1, 0, 1]);
```

Tako se sa `k = 2k + bit` broj gradi spreda: 1, 3, 6, 13. Na tome počiva [stepenovanje matrice](pojam:stepenovanje-matrice) u zadatku [Climbing Stairs](problem:0070#matrica).

## Procena veličine rezultata

Broj cifara je gruba, ali skoro besplatna mera veličine. Koren ima upola manje cifara od broja, pa odmah daje dobru početnu pretpostavku:

```rust
let x = 1_000_000_u32;
let guess = 1_u32 << (x.ilog2() + 1).div_ceil(2);
assert_eq!(guess, 1024); // pravi koren je 1000
```

Pretpostavka nikad nije više od dvaput veća od korena. Zadatak [Sqrt(x)](problem:0069#njutn) od nje stiže do tačnog odgovora za četiri koraka [Njutnove metode](pojam:njutnova-metoda), od kojih prvi nema ni deljenje.

## Zajednički početak dva broja

[XOR](pojam:xor) ima jedinicu tamo gde se brojevi razlikuju. Nule ispred prve takve jedinice su zato dužina zajedničkog početka:

```rust
let (a, b) = (0b0010_1101_u8, 0b0011_0101_u8);
assert_eq!((a ^ b).leading_zeros(), 3); // oba počinju sa 001
```

Kad su brojevi jednaki, XOR je nula i `leading_zeros` vrati punu širinu, što je i tačan odgovor. Na tome počiva rešenje zadatka [Bitwise AND of Numbers Range](problem:0201#razlika).

## Vodeće jedinice

`leading_ones` broji jedinice ispred prve nule. Isto je što i `leading_zeros` nad obrnutim bitovima:

```rust
assert_eq!(0b1110_0010_u8.leading_ones(), 3);
assert_eq!((!0b1110_0010_u8).leading_zeros(), 3);
assert_eq!(0b0111_1111_u8.leading_ones(), 0);
assert_eq!(u8::MAX.leading_ones(), 8);
```

U zapisu [UTF-8](pojam:utf-8) taj broj kaže koliko bajtova ima znak, i zadatak [UTF-8 Validation](problem:0393#grupa) ga koristi kao dužinu. Širina tipa je ovde presudna: isti broj kao pozitivan `i32` ima nulu ispred, pa je rezultat 0. Zato se prvo pretvori u `u8`.

## Stepeni dvojke

```rust
// Najveći stepen dvojke koji nije veći od x.
assert_eq!(1_u32 << 99_u32.ilog2(), 64);

// Najmanji koji nije manji od x ima gotovu metodu.
assert_eq!(99_u32.next_power_of_two(), 128);
assert_eq!(64_u32.next_power_of_two(), 64);
assert!(64_u32.is_power_of_two());
```

Isto se koristi i kad treba znati koliko polovljenja ima binarna pretraga. Za n mogućih odgovora je to najviše `n.ilog2() + 1`.

## Druge osnove

Postoje i `ilog10` i opšti `ilog`. Broj decimalnih cifara je tako jedan red:

```rust
assert_eq!(12_345_u32.ilog10() + 1, 5);
assert_eq!(1_000_u32.ilog10(), 3);
assert_eq!(81_u32.ilog(3), 4);
```

Dužina binarnog zapisa može da posluži i kao mesto u tabeli. Dva stepena trojke nikad nemaju istu dužinu, jer su brojevi iste dužine bliži od dva puta. Zato zadatak [Power of Three](problem:0326#kandidat) za svaki broj pročita jedinog kandidata i uporedi ga, bez deljenja.

## Zašto ne preko f64

Izraz `(x as f64).log2() as u32` izgleda isto, ali računa sa zaokruživanjem. Za velike brojeve tik ispod stepena dvojke vrednost se zaokruži naviše:

```rust
let x = (1_u64 << 60) - 1;
assert_eq!(x.ilog2(), 59);
assert_eq!((x as f64).log2() as u32, 60); // pogrešno
```

Već samo pretvaranje u [f64](pojam:f64) od tog broja napravi tačno 2⁶⁰, pa ni tačan logaritam više ne može da pomogne. Celobrojni metodi nemaju taj problem, a uz to su i brži.

## Na šta paziti

- **Širina tipa.** `leading_zeros` zavisi od tipa, a `ilog2` ne. Kad se pretvara iz jednog tipa u drugi, prvi daje drugačiji broj.
- **Nula.** Obradi je pre poziva `ilog2`, ili koristi `checked_ilog2`.
- **Druga strana broja.** Za najnižu jedinicu služi `trailing_zeros`, opisan na stranici [trailing_zeros i count_ones](pojam:trailing-zeros-i-count-ones).
