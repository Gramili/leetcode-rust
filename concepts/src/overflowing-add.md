---
title: overflowing_add
summary: Sabira i usput kaže da li je zbir izašao iz opsega tipa. Tako se prenosi između mašinskih reči.
related: checked-mul, saturating-mul, min-max, sabiranje-po-blokovima, prenos-cifre, i64-from
docs: u64::overflowing_add | https://doc.rust-lang.org/std/primitive.u64.html#method.overflowing_add
docs: u64::checked_add | https://doc.rust-lang.org/std/primitive.u64.html#method.checked_add
docs: u64::wrapping_add | https://doc.rust-lang.org/std/primitive.u64.html#method.wrapping_add
---
## Šta radi

Kad zbir ne staje u tip, višak se odseče, a ostatak kreće ispočetka, od nule. `overflowing_add` vraća oba podatka: odsečen zbir i `bool` koji kaže da li se to desilo.

```rust
assert_eq!(200_u8.overflowing_add(50), (250, false));
assert_eq!(200_u8.overflowing_add(100), (44, true)); // 300 - 256
assert_eq!(255_u8.overflowing_add(1), (0, true));
```

Iz para se uvek može dobiti pravi zbir: 44 + 256 = 300. Kod tipova bez znaka drugi podatak je zato tačno ono što se na papiru zove **prenos**.

## Sabiranje brojeva dužih od 64 bita

Dugačak broj se čuva kao niz `u64`, najniži deo prvi. Svaki deo je jedna „cifra“ u osnovi 2⁶⁴, a prelivanje je prenos u sledeću:

```rust
fn add(a: &[u64; 2], b: &[u64; 2]) -> ([u64; 2], bool) {
    let (low, carry) = a[0].overflowing_add(b[0]);
    // Na viši deo se dodaje i prenos, pa su moguća dva prelivanja.
    let (high, first) = a[1].overflowing_add(b[1]);
    let (high, second) = high.overflowing_add(u64::from(carry));
    ([low, high], first || second)
}

// (2⁶⁴ - 1) + 1 = 2⁶⁴
assert_eq!(add(&[u64::MAX, 0], &[1, 0]), ([0, 1], false));
assert_eq!(add(&[u64::MAX, u64::MAX], &[1, 0]), ([0, 0], true));
```

Oba prelivanja odjednom ne mogu da se dese: posle prvog je zbir najviše 2⁶⁴ − 2, pa još jedna jedinica staje.

## Primer iz zadatka

U zadatku [Add Binary](problem:0067#blokovi) u jedan `u64` staje osam cifara. Prenos iz najviše od njih nema kud, i javlja se baš kao prelivanje:

```rust
const FILL: u64 = 0xFEFE_FEFE_FEFE_FEFE;
let (left, right) = (0x0101_0101_0101_0101_u64, 1);
let (sum, overflow) = left.overflowing_add(right + FILL);
assert_eq!(sum & 0x0101_0101_0101_0101, 0); // osam nula
assert!(overflow); // i jedan prenos: 11111111 + 1
```

Zašto se dodaje `FILL`, piše na stranici [Sabiranje po blokovima](pojam:sabiranje-po-blokovima).

## Četiri načina da se sabere

Običan `+` u probnoj verziji programa prekida rad kad se zbir prelije, a u brzoj (`--release`) tiho odseče višak. Kad je prelivanje moguće, bolje je izričito reći šta treba da se desi:

| metoda | 200 + 100 u `u8` | kad je prava |
|---|---|---|
| `checked_add` | `None` | prelivanje je greška i treba je obraditi |
| `saturating_add` | 255 | dovoljno je stati na granici |
| `wrapping_add` | 44 | računa se ukrug, na primer za heš |
| `overflowing_add` | `(44, true)` | potreban je i ostatak i podatak o prenosu |

```rust
assert_eq!(200_u8.checked_add(100), None);
assert_eq!(200_u8.saturating_add(100), 255);
assert_eq!(200_u8.wrapping_add(100), 44);
assert_eq!(200_u8.overflowing_add(100), (44, true));
```

Za množenje postoje iste četiri varijante. Vidi [checked_mul](pojam:checked-mul) i [saturating_mul](pojam:saturating-mul).

## Oduzimanje

`overflowing_sub` radi isto u drugom smeru. Podatak tada znači **pozajmicu** od sledećeg mesta:

```rust
assert_eq!(3_u8.overflowing_sub(5), (254, true)); // 3 + 256 - 5
```

## Na šta paziti

- **Tipovi sa znakom.** Kod `i32` se prelivanje dešava na 2³¹, i rezultat skoči na negativan broj. Podatak i dalje kaže da se prelilo, ali to nije prenos kao na papiru:

```rust
assert_eq!(i32::MAX.overflowing_add(1), (i32::MIN, true));
```

- **Tri sabirka.** Zbir i prenos traže dva sabiranja, pa mogu da se preliju na dva mesta. Ili se proveravaju oba, kao u primeru sa dve reči, ili se dokaže da jedno od njih uvek staje.
- **Zaboravljen drugi podatak.** Ako se `bool` ne koristi, jasnije je napisati `wrapping_add`.

## Cena

Procesor pri svakom sabiranju ionako zabeleži da li se prelilo. Metoda samo pročita tu belešku, pa je cena praktično ista kao za običan plus.
