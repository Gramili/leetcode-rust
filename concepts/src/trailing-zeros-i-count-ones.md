---
title: trailing_zeros and count_ones
summary: Broj nula na desnom kraju binarnog zapisa i broj jedinica u njemu; u maski su to najmanji element i veličina skupa.
related: bitmaska, operacije-nad-bitovima, pomeranje-bitova, najmanje-mogucnosti-prvo, leading-zeros-i-ilog2, gosperov-postupak, grejov-kod, wrapping-neg
docs: u16::trailing_zeros | https://doc.rust-lang.org/std/primitive.u16.html#method.trailing_zeros
docs: u16::count_ones | https://doc.rust-lang.org/std/primitive.u16.html#method.count_ones
docs: u16::wrapping_neg | https://doc.rust-lang.org/std/primitive.u16.html#method.wrapping_neg
---
## Šta rade

Oba metoda postoje na svim celobrojnim tipovima i vraćaju `u32`:

- `x.count_ones()` je broj jedinica u binarnom zapisu;
- `x.trailing_zeros()` je broj nula na desnom kraju, pre prve jedinice.

```niz
x = 180 | {1} 0 {1} {1} 0 {1} (0) (0)
```

Jedinica ima četiri, a na desnom kraju su dve nule:

```rust
let x = 0b1011_0100_u8;
assert_eq!(x.count_ones(), 4);
assert_eq!(x.trailing_zeros(), 2);

// Srodni metodi:
assert_eq!(x.count_zeros(), 4);
assert_eq!(x.leading_zeros(), 0);
assert_eq!(0b0111_u8.trailing_ones(), 3);
```

## Šta to znači za skup

Ako je broj [bitmaska](pojam:bitmaska), dakle skup, ovi metodi odgovaraju na dva najčešća pitanja:

- **koliko** elemenata ima: `count_ones`;
- koji je **najmanji** element: `trailing_zeros`.

Broj nula pre prve jedinice je upravo mesto te jedinice. Ako cifri d pripada bit d − 1, najmanja cifra iz maske je `trailing_zeros() + 1`. U zadatku [Sudoku Solver](problem:0037#sirenje_ogranicenja) se odmah pravi i znak: `b'1' + free.trailing_zeros() as u8`.

## Prolaz kroz sve jedinice

Najčešća upotreba je obilazak skupa. Uzme se najmanji element, zatim se njegov bit obriše, i tako dok ne ostane nula:

```rust
fn elements(mut mask: u32) -> Vec<u32> {
    let mut out = Vec::new();
    while mask != 0 {
        out.push(mask.trailing_zeros());
        mask &= mask - 1; // briše najnižu jedinicu
    }
    out
}

assert_eq!(elements(0b1001_0010), [1, 4, 7]);
assert_eq!(elements(0), []);
```

Petlja se vrti onoliko puta koliko ima jedinica. Obično ispitivanje svakog bita redom vrtelo bi se uvek 32 puta, i za skup od samo jednog elementa.

## Zašto `mask & (mask - 1)` briše najnižu jedinicu

Oduzimanje jedinice pozajmljuje od prve jedinice zdesna. Ona postane nula, a nule desno od nje postanu jedinice. Sve levo od nje ostaje isto:

```niz
mask | 1 0 1 {1} 0 0
mask - 1 | 1 0 1 (0) (1) (1)
presek | 1 0 1 0 0 0
```

Presek zato zadrži levi deo, a od najniže jedinice nadalje ostanu nule.

## Zašto `mask & mask.wrapping_neg()` ostavlja samo nju

Negacija u dvojnom komplementu je „okreni sve bitove, pa dodaj jedan“. Levo od najniže jedinice svi bitovi su okrenuti, pa je presek tu nula. Najniža jedinica ostaje jedinica:

```rust
let mask = 0b10_1100_u16;
assert_eq!(mask & mask.wrapping_neg(), 0b00_0100);
assert_eq!(mask & (mask - 1), 0b10_1000);

// Zajedno daju celu masku.
assert_eq!((mask & mask.wrapping_neg()) | (mask & (mask - 1)), mask);
```

Tip bez znaka nema operator `-`, pa se piše `wrapping_neg()`. Ovaj oblik je zgodan kad treba **bit**, a ne njegov redni broj, na primer da se doda u drugu masku. Tako radi drugo rešenje u zadatku [Sudoku Solver](problem:0037#najmanje_mogucnosti).

## Zamke

**Nula nema jedinicu.** `0_u16.trailing_zeros()` nije greška, nego 16, dakle širina tipa. Ako maska može da bude prazna, to mora prvo da se proveri:

```rust
assert_eq!(0_u16.trailing_zeros(), 16);
assert_eq!(0_u32.trailing_zeros(), 32);

let smallest = |mask: u16| (mask != 0).then(|| mask.trailing_zeros());
assert_eq!(smallest(0b1000), Some(3));
assert_eq!(smallest(0), None);
```

**`mask - 1` za nulu.** Kod tipa bez znaka je to prekoračenje, i program u razvojnom režimu puca. U petlji `while mask != 0` do toga ne može da dođe.

**Rezultat je `u32`, bez obzira na tip broja.** Za indeks u nizu treba `as usize`.

**Negativni brojevi.** `(-1_i32).count_ones()` je 32, jer su u dvojnom komplementu svi bitovi uključeni. Maske zato uvek drži u tipu bez znaka.

## Da li je tačno jedna jedinica

Pitanje „da li skup ima tačno jedan element“ isto je što i „da li je broj stepen dvojke“. Za njega postoji poseban metod:

```rust
for mask in 0_u16..512 {
    assert_eq!(mask.count_ones() == 1, mask.is_power_of_two());
}
```

Kad broj predstavlja skup, `count_ones() == 1` jasnije kaže šta se pita.

## Koliko košta

Procesori imaju posebne naredbe za oba posla. Rust ih ipak ne koristi uvek: podrazumevano se prevodi za najstarije procesore te porodice, pa se `count_ones` na njima sastavlja od petnaestak prostih operacija. Kako, prikazuje [Number of 1 Bits](problem:0191#zbirovi). I to je stalno i malo vreme, bez petlje i grananja.

Ako program sme da radi samo na računaru na kome se prevodi, naredbe se dobijaju sa `RUSTFLAGS="-C target-cpu=native"`. LeetCode to ne nudi, a ni merenja na ovim stranicama to ne koriste.

## Šta uradi dodavanje jedinice

Dodavanje pretvori jedinice sa kraja u nule, a prvu nulu u jedinicu. Broj jedinica se zato promeni za `1 - z`, gde je z broj nula na kraju **novog** broja:

```rust
for i in 1_u32..1_000 {
    let before = (i - 1).count_ones() as i32;
    assert_eq!(i.count_ones() as i32, before + 1 - i.trailing_zeros() as i32);
}
```

Tako jedno od rešenja zadatka [Counting Bits](problem:0338#prethodni) broji jedinice za sve brojeve redom.

## Gde se vidi na delu

U zadatku [Sudoku Solver](problem:0037) `count_ones` bira polje na koje sme najmanje cifara, a `trailing_zeros` određuje koja se cifra upisuje.
