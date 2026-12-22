---
title: if let
summary: Uradi nešto samo ako vrednost ima očekivani oblik, i odmah iz nje izvuci ono što treba.
related: while-let, match-sa-uslovom, hashmap, take, match, let-else, operator-upitnik, is-some-and-i-is-none-or
docs: if let (knjiga) | https://doc.rust-lang.org/book/ch06-03-if-let.html
docs: if let (referenca jezika) | https://doc.rust-lang.org/reference/expressions/if-expr.html#if-let-patterns
---
## Šta radi

U Rustu se vrednost koje možda nema predstavlja tipom `Option`: ili je `Some(vrednost)` ili `None`. Da bi se do vrednosti došlo, mora se proveriti koji je slučaj. `if let` to radi u jednom potezu: proveri oblik i, ako odgovara, izvuče sadržaj u novu promenljivu.

```rust
use std::collections::HashMap;

let seen = HashMap::from([(7, 4)]);

if let Some(&j) = seen.get(&7) {
    assert_eq!(j, 4); // j postoji samo unutar ovog bloka
} else {
    unreachable!("broj 7 je u mapi");
}
```

Čita se: „ako `seen.get(&7)` ima oblik `Some(&j)`, izvrši blok sa tim `j`“.

## Zašto ne prvo provera, pa čitanje

Iz drugih jezika se lako prenese navika da se prvo pita da li ključ postoji, pa se onda čita. To ima dve mane:

```rust
use std::collections::HashMap;
let seen = HashMap::from([(7, 4)]);

// Radi, ali ključ se traži dvaput.
if seen.contains_key(&7) {
    let j = seen[&7];
    assert_eq!(j, 4);
}

// Jedna pretraga, i nije moguće zaboraviti proveru.
if let Some(&j) = seen.get(&7) {
    assert_eq!(j, 4);
}
```

Osim brzine, bitnija je sigurnost. U prvoj verziji provera i čitanje mogu greškom da se razdvoje, a u drugoj promenljiva `j` bez provere ni ne postoji.

## if let ili match

`match` mora da pokrije sve slučajeve, a `if let` služi kad zanima samo jedan. Ova dva zapisa su jednaka:

```rust
let value: Option<i32> = Some(5);
let mut total = 0;

match value {
    Some(n) => total += n,
    None => {}
}

if let Some(n) = value {
    total += n;
}

assert_eq!(total, 10);
```

Ako i drugi slučaj ima posao, `match` je obično pregledniji. Prednost je i što kompajler upozori kad se u `enum` doda nova mogućnost.

## Dodatni uslov

Od izdanja 2024 uz `if let` može da stoji i običan uslov, povezan sa `&&`:

```rust
let digits = [2, 4, 9];

if let Some(&d) = digits.get(1)
    && d > 3
{
    assert_eq!(d, 4);
} else {
    unreachable!();
}
```

U starijim izdanjima se za isto koristi ugnežđeni `if` ili [match sa uslovom](pojam:match-sa-uslovom).

## Srodni oblici

- `while let` ponavlja dok oblik odgovara: [while let](pojam:while-let).
- `let ... else` rešava obrnut slučaj: ako oblik ne odgovara, izađi odmah.

```rust
fn first_doubled(numbers: &[i32]) -> Option<i32> {
    let Some(first) = numbers.first() else {
        return None; // prazan niz
    };
    Some(first * 2) // dalje se radi bez uvlačenja
}

assert_eq!(first_doubled(&[4, 1]), Some(8));
assert_eq!(first_doubled(&[]), None);
```

Primeri iz zadataka: pretraga mape u [Two Sum](problem:0001#hash_jedan_prolaz) i uzimanje čvora iz liste u [Add Two Numbers](problem:0002#nova_lista).
