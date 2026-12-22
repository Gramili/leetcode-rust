---
title: Ordering
summary: Rezultat poređenja dve vrednosti, sa tačno tri mogućnosti: manje, jednako, veće.
related: match-sa-uslovom, sortiranje, dva-pokazivaca, binarna-pretraga, reverse, binaryheap, leksikografski-poredak
docs: Ordering | https://doc.rust-lang.org/std/cmp/enum.Ordering.html
docs: Ord::cmp | https://doc.rust-lang.org/std/cmp/trait.Ord.html#tymethod.cmp
---
## Šta je

Metoda `cmp` poredi dve vrednosti i vraća `Ordering`, tip sa tri moguće vrednosti:

```rust
use std::cmp::Ordering;

assert_eq!(3.cmp(&5), Ordering::Less);
assert_eq!(5.cmp(&5), Ordering::Equal);
assert_eq!(9.cmp(&5), Ordering::Greater);
```

Čita se sleva: `a.cmp(&b)` govori kakvo je `a` u odnosu na `b`. Argument je referenca, jer poređenje ne treba da preuzme vrednost.

## Zašto je bolji od dva if

Kod tri ishoda se lako pogreši sa `if`, `else if` i `else`: jedan slučaj se zaboravi ili se umesto `<` napiše `<=`. `match` mora da pokrije sve tri vrednosti, pa zaboravljen slučaj ne može ni da se prevede.

```rust
use std::cmp::Ordering;

/// Binarna pretraga u sortiranom nizu.
fn find(numbers: &[i32], target: i32) -> Option<usize> {
    let (mut from, mut to) = (0, numbers.len());
    while from < to {
        let middle = from + (to - from) / 2;
        match numbers[middle].cmp(&target) {
            Ordering::Less => from = middle + 1,
            Ordering::Greater => to = middle,
            Ordering::Equal => return Some(middle),
        }
    }
    None
}

let numbers = [2, 3, 7, 8, 11, 15];
assert_eq!(find(&numbers, 8), Some(3));
assert_eq!(find(&numbers, 4), None);
```

Na isti način se u [Two Sum](problem:0001#dva_pokazivaca) odlučuje koji se pokazivač pomera.

## Sortiranje po više osobina

Funkcije za sortiranje očekuju baš `Ordering`. Dva poređenja se nadovezuju sa `then_with`: drugo važi samo ako je prvo dalo jednakost.

```rust
let mut words = vec!["som", "lopta", "rak", "jabuka"];

// Prvo po dužini, a kod iste dužine po abecedi.
words.sort_by(|a, b| a.len().cmp(&b.len()).then_with(|| a.cmp(b)));
assert_eq!(words, ["rak", "som", "lopta", "jabuka"]);

// Obrnut redosled: od najduže.
words.sort_by(|a, b| a.len().cmp(&b.len()).reverse());
assert_eq!(words[0], "jabuka");
```

## Kako porediti sopstvene tipove

Ako sva polja umeju da se porede, dovoljno je `derive`. Porede se redom kojim su napisana:

```rust
#[derive(PartialEq, Eq, PartialOrd, Ord, Debug)]
struct Version {
    major: u32,
    minor: u32,
}

assert!(Version { major: 2, minor: 0 } > Version { major: 1, minor: 9 });
```

## Decimalni brojevi

Za `f64` ne postoji `cmp`, jer se `NaN` ne može porediti ni sa čim. Postoji `partial_cmp`, koji vraća `Option<Ordering>`, i `total_cmp`, koji i za `NaN` ima dogovoreno mesto:

```rust
use std::cmp::Ordering;

assert_eq!(1.5_f64.partial_cmp(&2.0), Some(Ordering::Less));
assert_eq!(f64::NAN.partial_cmp(&2.0), None);
assert_eq!(1.5_f64.total_cmp(&2.0), Ordering::Less);
```

## Zamka

Poređenje oduzimanjem, `a - b`, poznato iz jezika C, u Rustu nema smisla: `cmp` je jednako brz, a oduzimanje može da prekorači granice tipa i da pogrešan odgovor.
