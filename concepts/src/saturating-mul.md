---
title: saturating_mul
summary: Množenje koje se, umesto da prekorači tip, zadrži na njegovoj najbližoj granici.
related: cifra-po-cifra, matematika, checked-mul, wrapping-add
docs: i32::saturating_mul | https://doc.rust-lang.org/std/primitive.i32.html#method.saturating_mul
docs: i32::saturating_add | https://doc.rust-lang.org/std/primitive.i32.html#method.saturating_add
docs: i32::saturating_sub | https://doc.rust-lang.org/std/primitive.i32.html#method.saturating_sub
---
## Šta radi

Svaki celobrojni tip ima najmanju i najveću vrednost. Kad tačan rezultat ne staje, `saturating_mul` vraća granicu na toj strani. Taj postupak se zove **zasićenje**.

```rust
assert_eq!(1_000_i32.saturating_mul(1_000), 1_000_000);          // staje
assert_eq!(1_000_000_i32.saturating_mul(1_000_000), i32::MAX);   // ne staje
assert_eq!((-1_000_000_i32).saturating_mul(1_000_000), i32::MIN);
```

Rezultat je uvek običan broj, pa se u izrazima koristi bez dodatne provere. Isto postoji i za druge operacije: `saturating_add`, `saturating_sub` i `saturating_pow`.

## Četiri načina da se reši prekoračenje

| Oblik | Kad rezultat ne staje | Primer za `200_u8` i `100_u8` |
|---|---|---|
| `a + b` | Prekid u razvojnoj verziji, inače podrazumevano premotavanje | Prekid ili 44 |
| `saturating_add` | Ostaje na granici | 255 |
| `checked_add` | `None` | `None` |
| `wrapping_add` | Premotava se od početka | 44 |

```rust
let (a, b) = (200_u8, 100_u8);
assert_eq!(a.saturating_add(b), 255);
assert_eq!(a.checked_add(b), None);
assert_eq!(a.wrapping_add(b), 44); // 300 - 256
```

Izbor zavisi od toga šta prekoračenje znači. Ako je granica smislen odgovor, uzmi zasićenje. Ako je prekoračenje greška o kojoj neko treba da zna, uzmi [checked_mul](pojam:checked-mul).

## Čitanje broja bez ijedne provere

Broj se gradi množenjem sa 10 i dodavanjem cifre. Sa zasićenjem predugačak broj sam stane na granici:

```niz
posle 9 cifara | 2 1 4 7 4 8 3 6 4
·10 + 8 ne staje | [2] [1] [4] [7] [4] [8] [3] [6] [4] [7]
```

```rust
fn read_digits(text: &str) -> i32 {
    text.bytes()
        .take_while(u8::is_ascii_digit)
        .fold(0_i32, |value, byte| {
            value
                .saturating_mul(10)
                .saturating_add(i32::from(byte - b'0'))
        })
}

assert_eq!(read_digits("1337c0d3"), 1337);
assert_eq!(read_digits("2147483647"), i32::MAX); // staje tačno
assert_eq!(read_digits("2147483648"), i32::MAX); // za jedan preveliko
assert_eq!(read_digits("99999999999999999999"), i32::MAX);
```

Bitno je da granica ostane i posle nje: `i32::MAX` puta 10 je opet prekoračenje, pa nove cifre ne mogu da pokvare rezultat. Tako radi [String to Integer (atoi)](problem:0008#jedan_prolaz).

## Negativna granica

Donja granica je za jedan dalje od nule: -2147483648 postoji, a 2147483648 ne. Zato promena znaka na kraju može da promaši:

```rust
// Pogrešno: prvo pozitivan broj, pa minus.
let late = -214_748_364_i32.saturating_mul(10).saturating_add(8);
assert_eq!(late, -2_147_483_647);

// Ispravno: sve vreme na negativnoj strani.
let early = (-214_748_364_i32).saturating_mul(10).saturating_sub(8);
assert_eq!(early, i32::MIN);
```

U prvom primeru se vidi i zamka sa prioritetom: poziv metode je jači od znaka minus, pa se minus primeni tek na kraju.

## Oduzimanje bez odlaska ispod nule

Kod tipova bez znaka donja granica je nula. `saturating_sub` je zato kratak zapis za „oduzmi, ali ne ispod nule“:

```rust
let nums: [i32; 0] = [];
assert_eq!(nums.len().saturating_sub(1), 0); // len() - 1 bi ovde pukao

let stock = 3_u32;
assert_eq!(stock.saturating_sub(5), 0);
```

## Na šta paziti

- **Tiho skriva prekoračenje.** Iz rezultata `i32::MAX` se ne vidi da li je tačan ili zasićen. Novac i brojači obično traže `checked_` oblik.
- **Redosled utiče na rezultat.** Kad se jednom dođe do granice, oduzimanje kreće od nje, a ne od tačne vrednosti:

```rust
let value = i32::MAX.saturating_add(100).saturating_sub(100);
assert_eq!(value, i32::MAX - 100); // a ne i32::MAX
```
