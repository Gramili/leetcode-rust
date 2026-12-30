---
title: wrapping_add
summary: Sabiranje koje namerno zadrži samo onoliko bitova koliko staje u tip, umesto da prekine program.
related: checked-mul, saturating-mul, checked-add-signed, operacije-nad-bitovima, kotrljajuci-hes, majersov-postupak, get, wrapping-neg
docs: i32::wrapping_add | https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_add
docs: u32::wrapping_mul | https://doc.rust-lang.org/std/primitive.u32.html#method.wrapping_mul
docs: std::num::Wrapping | https://doc.rust-lang.org/std/num/struct.Wrapping.html
docs: Prekoračenje (knjiga) | https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-overflow
---
## Šta radi

Kad zbir ne staje u tip, `wrapping_add` odbaci bitove viška i vrati ostatak. Brojevi se ponašaju kao kazaljka na satu: posle najvećeg opet dolazi najmanji.

```rust
assert_eq!(200_u8.wrapping_add(100), 44); // 300 − 256
assert_eq!(i32::MAX.wrapping_add(1), i32::MIN);
assert_eq!(5_u8.wrapping_sub(6), 255);
assert_eq!(1_000_000_u32.wrapping_mul(1_000_000), 3_567_587_328);
```

Kad zbir staje, rezultat je isti kao sa običnim `+`.

## Zašto ne obično sabiranje

Običan `+` znači „siguran sam da staje“. U razvojnoj verziji programa Rust to i proverava, i prekida rad ako nije tako. U verziji `--release` provere podrazumevano nema, pa se broj tiho premota. Isti program tako ume da radi na jednom mestu, a da padne na drugom.

`wrapping_add` kaže „znam da možda ne staje, i hoću baš ostatak“. Ponašanje je svuda isto, i onaj ko čita kod vidi da je namerno.

| Metoda | Šta kaže čitaocu |
|---|---|
| `+` | Prekoračenja nema; ako ga bude, to je greška |
| `wrapping_add` | Hoću ostatak pri deljenju sa 2ⁿ |
| [`checked_add`](pojam:checked-mul) | Javi mi ako ne staje |
| [`saturating_add`](pojam:saturating-mul) | Ostani na granici |

## Kad je ostatak dovoljan

Sabiranje, oduzimanje i množenje poštuju ostatak: svejedno je da li se višak odbacuje posle svakog koraka ili tek na kraju. Zato važi korisno pravilo:

**Ako pravi rezultat staje u tip, a računao se samo sabiranjem, oduzimanjem i množenjem, premotan račun daje tačan rezultat, ma koliko da su međurezultati bili veliki.**

```rust
let (a, b) = (3_000_000_000_u32, 2_500_000_000_u32);
let sum = a.wrapping_add(b); // pravi zbir ne staje
assert_eq!(sum.wrapping_sub(b), a); // a posle oduzimanja je opet tačno

// Isto i preko množenja: 70 000² − 69 999 · 70 001 = 1
let square = 70_000_u32.wrapping_mul(70_000);
let other = 69_999_u32.wrapping_mul(70_001);
assert_eq!(square.wrapping_sub(other), 1);
```

U zadatku [Unique Paths II](problem:0063#jedan_red) to pravilo nosi rešenje. Do polja u ćorsokaku vodi ogroman broj puteva, ali oni ne ulaze u odgovor, a odgovor staje u 32 bita. U [drugom rešenju](problem:0063#oduzimanje) istog zadatka se i oduzima i množi sa ostacima brojeva koji imaju preko pedeset cifara.

Isto važi i za broj načina u zadatku [Distinct Subsequences](problem:0115#jedan_red): početak tražene reči ume da se dobije na ogroman broj načina, a da se cela reč ne dobije nijednim.

## Šta ne podnosi premotavanje

- **Deljenje i ostatak.** Polovina premotanog broja nije premotana polovina.
- **Poređenje.** Premotan broj može da bude manji od oba sabirka, pa `min`, `max`, `<` i sortiranje više nemaju smisla.

```rust
let big = 200_u8.wrapping_add(100); // 44, umesto 300
assert!(big < 200); // poredak je izgubljen
assert_ne!(big / 2, 150); // a i polovina
```

## Srodne metode i tip Wrapping

Postoje i `wrapping_neg`, `wrapping_abs`, `wrapping_pow` i druge. Kad je ceo račun premotan, imena metoda postanu zamorna, pa služi tip `Wrapping` sa običnim znacima:

```rust
use std::num::Wrapping;

/// Mali mešač bitova, kakvi se koriste za heš.
fn mix(text: &str) -> u32 {
    let mut hash = Wrapping(2_166_136_261_u32);
    for byte in text.bytes() {
        hash ^= Wrapping(u32::from(byte));
        hash *= Wrapping(16_777_619);
    }
    hash.0
}

assert_eq!(mix(""), 2_166_136_261);
assert_ne!(mix("ab"), mix("ba"));
```

Ako treba i rezultat i podatak da li je bilo prekoračenja, tu je `overflowing_add`:

```rust
assert_eq!(200_u8.overflowing_add(100), (44, true));
assert_eq!(200_u8.overflowing_add(50), (250, false));
```

## Na šta paziti

- Ne koristi `wrapping_add` samo da bi prekid nestao. Ako se broj koji ne staje posle poredi ili vraća, greška je i dalje tu, samo se ne vidi.
- Širi tip nije uvek zamena. U zadatku 63 ni `i128` ne bi bio dovoljan za najveću tabelu. Isto je u zadatku [Combination Sum IV](problem:0377#tabela): polja koja odgovoru ne trebaju imaju i po 150 cifara, a odgovor staje u 32 bita.
- Sličan postupak sa sopstvenim modulom je [kotrljajući heš](pojam:kotrljajuci-hes).
