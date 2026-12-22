---
title: Factorial
serbian: Faktorijel
summary: Proizvod svih brojeva od 1 do n. Kaže na koliko načina može da se poređa n različitih stvari.
related: permutacije, kombinacije, hipov-algoritam, sum-i-product, checked-mul, matematika, faktorijelni-brojni-sistem, binomni-koeficijenti
---
## Šta je

Faktorijel broja n je proizvod svih celih brojeva od 1 do n. Piše se n!:

```niz
4! = 24 | 1 2 3 4
```

Nula faktorijel je po dogovoru 1. To nije izuzetak, nego jedini smislen odgovor: prazan spisak može da se poređa na tačno jedan način.

## Odakle dolazi

Pet ljudi staje u red. Na prvo mesto može bilo ko od pet, na drugo bilo ko od preostalih četiri, i tako dalje. Izbori se množe, jer se svaki raniji nastavlja na sve kasnije: 5 · 4 · 3 · 2 · 1 = 120.

Zato je n! broj [permutacija](pojam:permutacije), odnosno redosleda n različitih stvari. U zadatku [Permutations](problem:0046) je to dužina rezultata.

## Koliko brzo raste

| n | n! | primer |
|---|---|---|
| 5 | 120 | |
| 8 | 40.320 | granica zadatka 47 |
| 10 | 3.628.800 | sekunda posla, otprilike |
| 12 | 479.001.600 | najveći koji staje u `i32` |
| 20 | oko 2,4 · 10¹⁸ | najveći koji staje u `u64` |

Svaki sledeći je n puta veći od prethodnog, pa raste brže od 2ⁿ i od bilo kog stepena. Kad algoritam ima složenost O(n!), korak sa 10 na 11 elemenata ga uspori jedanaest puta.

Važi i obrnuto: ako zadatak dozvoljava najviše osam ili deset elemenata, to je nagoveštaj da se očekuje obilazak svih redosleda.

## U Rustu

Najkraće je sa [product](pojam:sum-i-product). Prazan opseg daje 1, pa i 0! ispadne tačno:

```rust
fn factorial(n: u64) -> u64 {
    (1..=n).product()
}

assert_eq!(factorial(0), 1);
assert_eq!(factorial(5), 120);
assert_eq!(factorial(20), 2_432_902_008_176_640_000);
```

Za 21 rezultat ne staje u `u64`. U razvojnoj verziji program tada stane, a u optimizovanoj tiho da pogrešan broj. Ako n dolazi spolja, bolje je množiti sa [checked_mul](pojam:checked-mul):

```rust
fn factorial(n: u64) -> Option<u64> {
    (1..=n).try_fold(1_u64, |product, k| product.checked_mul(k))
}

assert_eq!(factorial(20), Some(2_432_902_008_176_640_000));
assert_eq!(factorial(21), None);
```

## Kad ima jednakih

Ako se neka vrednost javlja c puta, njeni primerci se međusobno mešaju na c! načina, a da se ništa ne vidi. Zato se broj redosleda deli sa c! za svaku vrednost:

```rust
fn factorial(n: usize) -> usize {
    (1..=n).product()
}

/// Niz mora da bude sortiran, da bi jednaki bili jedan do drugog.
fn distinct_orders(sorted: &[i32]) -> usize {
    sorted
        .chunk_by(|a, b| a == b)
        .fold(factorial(sorted.len()), |all, run| all / factorial(run.len()))
}

assert_eq!(distinct_orders(&[1, 1, 2]), 3);
assert_eq!(distinct_orders(&[1, 1, 2, 2]), 6);
assert_eq!(distinct_orders(&[1, 1, 2, 2, 3, 3, 4, 4]), 2520);
assert_eq!(distinct_orders(&[5; 8]), 1);
```

Toliko redosleda ima rezultat zadatka [Permutations II](problem:0047). Istom formulom se u testovima proverava da nijedan ne nedostaje.

## Veza sa kombinacijama

Broj načina da se od n stvari izabere k, kad redosled nije bitan, je n! / (k! · (n − k)!). To je ista ideja kao kod jednakih: izabrane među sobom mogu da se ispremeštaju na k! načina, a neizabrane na (n − k)!. Vidi [Kombinacije](pojam:kombinacije).

Po toj formuli ne treba računati direktno. Brojevi u njoj su ogromni i kad je rezultat mali. U zadatku [Pascal's Triangle II](problem:0119#faktorijeli) rezultat ima najviše deset cifara, a račun traži `u128`, koji je dovoljan samo do 34!. Bolje je množiti i deliti naizmenično:

```rust
fn choose(n: u64, k: u64) -> u64 {
    // Posle svakog koraka je deljenje bez ostatka.
    (1..=k).fold(1, |ways, i| ways * (n - k + i) / i)
}

assert_eq!(choose(5, 2), 10);
assert_eq!(choose(40, 3), 9880); // iako 40! ne staje ni u u128
```

## Koliko nula ima na kraju

Česta zagonetka: koliko nula ima na kraju broja 100!? Nula nastaje od para 2 · 5, a dvojki ima više nego petica. Zato se broje samo petice: 100 / 5 = 20 brojeva ima jednu, a 100 / 25 = 4 broja još po jednu. Ukupno 24. Za svaki prost broj isto radi [Ležandrova formula](pojam:legendrova-formula), a slikom, sloj po sloj, zadatak [Factorial Trailing Zeroes](problem:0172#deljenje).

```rust
fn trailing_zeros_of_factorial(mut n: u32) -> u32 {
    let mut zeros = 0;
    while n > 0 {
        n /= 5;
        zeros += n;
    }
    zeros
}

assert_eq!(trailing_zeros_of_factorial(10), 2); // 3628800
assert_eq!(trailing_zeros_of_factorial(100), 24);
```

## Zamke

- **Prekoračenje.** `i32` staje već posle 12!, a `u64` posle 20!. Proveri granice pre nego što izabereš tip.
- **0! je 1**, a ne 0. Ako petlja kreće od nule, ceo proizvod postane nula.
- **Rezervisanje memorije.** `Vec::with_capacity` sa n! mesta je zgodno za malo n. Za n = 13 bi već tražilo preko sto gigabajta, i to pre nego što ijedan redosled nastane.

Faktorijeli mogu da budu i vrednosti mesta u zapisu broja: vidi [Faktorijelni brojni sistem](pojam:faktorijelni-brojni-sistem) i zadatak [Permutation Sequence](problem:0060#blokovi).
