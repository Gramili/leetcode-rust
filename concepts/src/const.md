---
title: const
summary: Vrednost poznata već pri prevođenju. Ne pravi se u toku rada i ne može da se promeni.
related: niz, direktno-adresiranje, match, zivotni-vek
docs: Konstante (knjiga) | https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html#constants
docs: Konstante (referenca jezika) | https://doc.rust-lang.org/reference/items/constant-items.html
docs: Izračunavanje pri prevođenju | https://doc.rust-lang.org/reference/const_eval.html#const-functions
---
## Šta radi

`const` daje ime vrednosti koju kompajler izračuna dok prevodi program. Kad se program pokrene, ona je već gotova.

```rust
const LIMIT: i32 = 3999;
const SECONDS_PER_DAY: u32 = 24 * 60 * 60; // izračuna se pri prevođenju

assert_eq!(LIMIT, 3999);
assert_eq!(SECONDS_PER_DAY, 86_400);
```

Dva pravila se razlikuju od `let`: tip mora da se napiše, a ime se po dogovoru piše velikim slovima.

## Tabela unutar funkcije

Konstanta sme da stoji i unutar funkcije. Tada se vidi samo u njoj, ali se **ne** pravi iznova pri svakom pozivu.

```rust
fn ones(digit: usize) -> &'static str {
    const ONES: [&str; 5] = ["", "I", "II", "III", "IV"];
    ONES[digit]
}

assert_eq!(ones(3), "III");
assert_eq!(ones(0), "");
```

Za zadatke sa LeetCode-a je to zgodno, jer sve što rešenju treba ostaje u jednoj funkciji. Tako stoje tabele u zadatku [Integer to Roman](problem:0012#tabela). Za razliku od njih, `HashMap` ne može da bude obična konstanta, jer zauzima memoriju na heap-u, a to je moguće tek kad program radi.

## Dužina niza je deo tipa

U `[&str; 5]` mora da piše tačan broj elemenata. Ako neki nedostaje, program se ne prevodi:

```rust,compile_fail
const ONES: [&str; 10] = ["", "I", "II", "III"]; // samo četiri
```

Kod ručno pisanih tabela je to besplatna provera.

## Konstanta iz bloka koda

Vrednost ne mora da se napiše element po element. Može da se izračuna u bloku, i tada su dozvoljene i promenljive i petlje `while`. Sve se to izvrši pri prevođenju.

```rust
const VALUE: [i32; 128] = {
    let mut value = [0; 128];
    value[b'I' as usize] = 1;
    value[b'V' as usize] = 5;
    value[b'X' as usize] = 10;
    value
};

const SQUARES: [u32; 6] = {
    let mut squares = [0; 6];
    let mut i = 0;
    while i < 6 {
        squares[i] = (i * i) as u32;
        i += 1;
    }
    squares
};

assert_eq!(VALUE[usize::from(b'X')], 10);
assert_eq!(VALUE[usize::from(b'A')], 0);
assert_eq!(SQUARES, [0, 1, 4, 9, 16, 25]);
```

Prvi primer je tabela iz zadatka [Roman to Integer](problem:0013#zdesna).

U bloku ne radi sve. Petlja `for` i pretvaranje `usize::from` tu nisu dozvoljeni, pa se koriste `while` i `as`. Funkcija koju takav blok poziva mora i sama da bude označena sa `const fn`:

```rust
const fn square(n: u32) -> u32 {
    n * n
}

const AREA: u32 = square(12);
assert_eq!(AREA, 144);
assert_eq!(square(3), 9); // radi i kao obična funkcija
```

To je korisno kad se ista stvar računa i za poznate i za nepoznate podatke. U zadatku [Keyboard Row](problem:0500#maske) jedna funkcija pravi masku slova za tri reda tastature, pri prevođenju, i za svaku reč, dok program radi.

## Greška se vidi pri prevođenju

Prekoračenje ili pogrešan indeks u konstanti ne čeka pokretanje programa:

```rust,compile_fail
const TOO_BIG: i32 = i32::MAX + 1;
```

## const, static i let

| | `let` | `const` | `static` |
|---|---|---|---|
| Kada nastaje | u toku rada | pri prevođenju | pri prevođenju |
| Gde je | na steku | upiše se tamo gde se koristi | jedno mesto u programu |
| Može van funkcije | ne | da | da |

`static` ima jednu stalnu adresu. Potreban je retko, najčešće za veoma velike tabele ili za stanje koje dele niti. Za sve ostalo je `const` uobičajen izbor.

## Na šta paziti

**Svaka upotreba je kopija.** Izmena preko konstante ne menja konstantu, nego privremenu kopiju koja odmah nestaje:

```rust
const START: [i32; 3] = [1, 2, 3];

let mut working = START; // kopija koja sme da se menja
working[0] = 9;
assert_eq!(working, [9, 2, 3]);
assert_eq!(START, [1, 2, 3]);
```

**Ne može da zavisi od ulaza.** Ako vrednost zavisi od parametra funkcije, ostaje `let`.
