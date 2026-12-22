---
title: or_default
summary: Upiše podrazumevanu vrednost ako ključa nema, i u oba slučaja vrati referencu na vrednost.
related: entry, hashmap, get-or-insert-with, prebrojavanje, kanonski-oblik, into-values
docs: Entry::or_default | https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html#method.or_default
docs: Default | https://doc.rust-lang.org/std/default/trait.Default.html
---
## Šta radi

`or_default` se poziva posle [entry](pojam:entry). Ako ključ postoji, vrati `&mut` na njegovu vrednost. Ako ne postoji, prvo upiše podrazumevanu vrednost, pa vrati referencu na nju:

```rust
use std::collections::HashMap;

let mut groups: HashMap<char, Vec<&str>> = HashMap::new();
for word in ["kos", "lav", "kit"] {
    let first = word.chars().next().unwrap();
    groups.entry(first).or_default().push(word);
}
assert_eq!(groups[&'k'], ["kos", "kit"]);
assert_eq!(groups[&'l'], ["lav"]);
```

Kod koji koristi vrednost ne mora da zna da li je ključ nov. To je cela korist: nema grananja, pa nema ni grane koja se zaboravi.

## Odakle podrazumevana vrednost

Iz osobine `Default`. Tip kaže koja je njegova „prazna“ vrednost:

| Tip | Podrazumevano |
|---|---|
| brojevi | `0` |
| `bool` | `false` |
| `String` | `""` |
| `Vec`, `HashMap`, `HashSet` | prazno |
| `Option` | `None` |
| par `(A, B)` | podrazumevano za oba |

```rust
assert_eq!(i32::default(), 0);
assert_eq!(<(u8, Option<char>)>::default(), (0, None));
assert!(Vec::<String>::default().is_empty());
```

Prazan `Vec` ne zauzima memoriju dok se u njega nešto ne doda, pa je ovo jeftino i kad je novih ključeva mnogo.

Za sopstveni tip je dovoljan jedan red:

```rust
use std::collections::HashMap;

#[derive(Default)]
struct Stats {
    games: u32,
    points: i64,
}

let mut table: HashMap<&str, Stats> = HashMap::new();
for (name, points) in [("ana", 3), ("iva", 1), ("ana", 2)] {
    let stats = table.entry(name).or_default();
    stats.games += 1;
    stats.points += points;
}
assert_eq!(table["ana"].games, 2);
assert_eq!(table["ana"].points, 5);
```

## Brojanje

Podrazumevani broj je nula, pa `or_default` može da zameni `or_insert(0)`:

```rust
use std::collections::HashMap;

let mut count: HashMap<char, u32> = HashMap::new();
for c in "banana".chars() {
    *count.entry(c).or_default() += 1;
}
assert_eq!(count[&'a'], 3);
```

Oba su ispravna. `or_insert(0)` otvoreno pokazuje početnu vrednost, pa se kod brojanja češće sreće. `or_default` je kraći kad je vrednost spisak ili mapa.

## Kada nije dovoljan

- Početna vrednost nije ona iz `Default`, na primer najmanji broj do sada: `or_insert(i32::MAX)`.
- Početna vrednost se računa: `or_insert_with(|| ...)`.
- Tip nema `Default`.

## Na delu

U zadatku [Group Anagrams](problem:0049#sortirana_slova) je ceo posao sa mapom jedan red: `groups.entry(key).or_default().push(word)`.

## Zamke

- **Čitanje koje upisuje.** Ako samo treba saznati da li ključ postoji, `entry(x).or_default()` ostavlja prazan zapis u mapi. Za čitanje služi `get`.
- **Tip mora da bude poznat.** Iz samog `or_default()` se ne vidi šta treba napraviti. Zato se tip mape navede, ili se zaključi iz onoga što sledi.
- **Zvezdica kod brojeva.** Vraća se referenca, pa se piše `*… += 1`. Kod `push` nije potrebna, jer pozivi metoda sami prate referencu.
