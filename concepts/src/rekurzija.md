---
title: Recursion
serbian: Rekurzija
summary: Funkcija rešava zadatak tako što istu funkciju pozove za manji zadatak.
related: povezana-lista, option-box, matematika, memoizacija, stek, vracanje-unazad, podeli-pa-vladaj, pretraga-u-dubinu
---
## Ideja

Rekurzija je rešavanje u dva dela. Reši se jedan mali korak, a ostatak se prepusti istoj funkciji. Pošto je ostatak manji od početnog zadatka, pozivi jednom stignu do slučaja koji je toliko jednostavan da se rešava odmah.

Svaka rekurzivna funkcija zato ima:

1. **Osnovni slučaj**, koji vraća rezultat bez novog poziva.
2. **Rekurzivni korak**, koji zadatak smanji i pozove samu sebe.

```rust
fn factorial(n: u64) -> u64 {
    if n == 0 {
        return 1; // osnovni slučaj
    }
    n * factorial(n - 1) // manji zadatak
}

assert_eq!(factorial(5), 120);
```

Ako osnovni slučaj nedostaje ili se zadatak ne smanjuje, pozivi se nikad ne završe i program pada jer se prepuni stack.

## Kako o njoj razmišljati

Početnici često pokušavaju da u glavi isprate sve pozive. To brzo postane nepregledno. Lakše je pretpostaviti da funkcija **već radi** za manji ulaz i zapitati se samo: ako mi neko da rešenje za ostatak, kako od njega da napravim rešenje za celinu?

Kod zbira elemenata liste odgovor je: saberi prvi element sa zbirom ostatka.

```rust
fn sum(numbers: &[i32]) -> i32 {
    match numbers {
        [] => 0,
        [first, rest @ ..] => first + sum(rest),
    }
}

assert_eq!(sum(&[2, 4, 9]), 15);
```

## Šta se dešava na steku

Za svaki poziv računar čuva njegove promenljive i mesto na koje treba da se vrati. Ti zapisi se slažu na **stek**. Dok se `sum([2, 4, 9])` izvršava, na steku u jednom trenutku čekaju sva četiri poziva:

```niz
dubina raste | [2,4,9]:#0 [4,9]:#1 [9]:#2 (prazno):#3
povratak | {15}:#0 {13}:#1 {9}:#2 {0}:#3
```

Zato rekurzija ima i skrivenu cenu: dubina poziva je dodatna memorija. Za listu od n elemenata to je O(n), iako se u kodu ne vidi nijedan niz. Glavna nit programa na Linuxu obično ima stack od 8 MB, a nove niti u Rustu podrazumevano 2 MB.

## Kada je rekurzija prirodna

Kad su podaci i sami rekurzivni:

- povezana lista je čvor i još jedna lista;
- stablo je čvor i nekoliko manjih stabala;
- izraz `(2 + 3) * 4` je operacija nad manjim izrazima.

U zadatku [Add Two Numbers](problem:0002#rekurzija) zbir dve liste je jedna cifra i zbir ostataka, pa kod skoro doslovno prati tu rečenicu.

## Rekurzija ili petlja

Ako funkcija zove samu sebe samo jednom, obično može da se napiše i kao petlja. Petlja ne troši stack i često je brža. Isti zbir:

```rust
fn sum(numbers: &[i32]) -> i32 {
    let mut total = 0;
    for n in numbers {
        total += n;
    }
    total
}

assert_eq!(sum(&[2, 4, 9]), 15);
```

Neki jezici garantuju da će poziv na samom kraju funkcije pretvoriti u petlju. Rust to **ne garantuje**, pa se na to ne sme osloniti.

Kod stabala i pretraga sa grananjem poziva ima više, i rekurzija je tada obično mnogo čitljivija od petlje sa ručnim stekom.

## Zamka: isti posao iznova

Kad se funkcija grana, lako može mnogo puta da rešava isti podzadatak. Fibonačijevi brojevi su poznat primer:

```rust
use std::collections::HashMap;

fn slow(n: u64) -> u64 {
    if n < 2 { n } else { slow(n - 1) + slow(n - 2) }
}

/// Isto, ali pamti ono što je već izračunato.
fn fast(n: u64, known: &mut HashMap<u64, u64>) -> u64 {
    if n < 2 {
        return n;
    }
    if let Some(&value) = known.get(&n) {
        return value;
    }
    let value = fast(n - 1, known) + fast(n - 2, known);
    known.insert(n, value);
    value
}

assert_eq!(slow(20), 6765);
assert_eq!(fast(80, &mut HashMap::new()), 23_416_728_348_467_685);
```

Prva verzija za svako povećanje n radi oko 1,6 puta više posla i za n = 80 se ne bi dočekala. Druga svaku vrednost računa jednom. Taj postupak se zove [memoizacija](pojam:memoizacija) i predstavlja ulaz u [dinamičko programiranje](pojam:dinamicko-programiranje).

Kad svaki korak ima više izbora, rekurzija ih obilazi redom i svaki povuče posle upotrebe: [vraćanje unazad](pojam:vracanje-unazad).

Kad se zadatak deli na nezavisne polovine, to je [podeli pa vladaj](pojam:podeli-pa-vladaj).
