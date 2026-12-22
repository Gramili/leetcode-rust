---
title: match guards
serbian: match sa uslovom
summary: Grana u match koja važi samo ako je, pored oblika, ispunjen i dodatni uslov.
related: if-let, ordering, hashmap, match, last-mut
docs: Uslovi u match (knjiga) | https://doc.rust-lang.org/book/ch19-03-pattern-syntax.html#adding-conditionals-with-match-guards
docs: Match guards (referenca jezika) | https://doc.rust-lang.org/reference/expressions/match-expr.html#match-guards
---
## Šta radi

`match` poredi vrednost sa spiskom oblika i izvršava prvu granu koja odgovara. Ponekad oblik nije dovoljan. Tada se iza njega doda `if` sa uslovom, koji može da koristi i promenljive upravo izvučene iz oblika.

```rust
fn describe(digit: Option<i32>) -> &'static str {
    match digit {
        Some(d) if d >= 10 => "nije cifra",
        Some(0) => "nula",
        Some(_) => "cifra",
        None => "nema ničega",
    }
}

assert_eq!(describe(Some(14)), "nije cifra");
assert_eq!(describe(Some(0)), "nula");
assert_eq!(describe(Some(7)), "cifra");
assert_eq!(describe(None), "nema ničega");
```

Engleski naziv za taj uslov je *match guard*, „čuvar grane“.

## Kad uslov nije ispunjen

Tada se ne izlazi iz `match`, nego se proveravaju **sledeće** grane. To se lepo vidi u zadatku Two Sum. Broj se traži u mapi, ali pogodak ne važi ako je to isti element:

```rust
use std::collections::HashMap;

fn partner(index: &HashMap<i32, usize>, need: i32, i: usize) -> Option<usize> {
    match index.get(&need) {
        Some(&j) if j != i => Some(j),
        _ => None, // ili ga nema, ili je to isti element
    }
}

let index = HashMap::from([(11, 2), (7, 4)]);
assert_eq!(partner(&index, 7, 5), Some(4));
assert_eq!(partner(&index, 11, 2), None); // našao bi samog sebe
assert_eq!(partner(&index, 99, 0), None);
```

Grana `_` ovde hvata dva različita razloga odjednom, što bi sa ugnežđenim `if` tražilo dva mesta u kodu.

## Redosled grana

Grane se proveravaju odozgo nadole. Uža mora da stoji pre šire, inače nikad neće doći na red. Da je u prvom primeru `Some(_)` bio na vrhu, `Some(0)` nikad ne bi bio dosegnut, i kompajler bi na to upozorio.

Kod grana sa uslovom upozorenja nema, jer kompajler ne ume da zaključi kada je uslov ispunjen. Iz istog razloga ne priznaje da su slučajevi pokriveni samo uslovima:

```rust
fn sign(n: i32) -> i32 {
    match n {
        n if n > 0 => 1,
        n if n < 0 => -1,
        _ => 0, // obavezna grana: „n == 0“ se ne podrazumeva
    }
}

assert_eq!([sign(5), sign(-5), sign(0)], [1, -1, 0]);
```

## Kada postoji bolji zapis

- Za poređenje dva broja je čistiji `cmp`: [Ordering](pojam:ordering).
- Za opsege uslov nije potreban, jer oblik može da bude opseg: `0..=9 => ...`.
- Za nekoliko vrednosti služi uspravna crta: `'a' | 'e' | 'i' => ...`.

```rust
fn kind(c: char) -> &'static str {
    match c {
        '0'..='9' => "cifra",
        'a' | 'e' | 'i' | 'o' | 'u' => "samoglasnik",
        _ => "ostalo",
    }
}

assert_eq!(kind('7'), "cifra");
assert_eq!(kind('e'), "samoglasnik");
assert_eq!(kind('k'), "ostalo");
```

Primena u zadatku: [Two Sum, rešenje sa dva prolaza](problem:0001#hash_dva_prolaza).
