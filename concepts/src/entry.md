---
title: entry
summary: Jednom pretragom nađe mesto u mapi i dozvoli da se popuni ako je prazno ili izmeni ako nije.
related: hashmap, prebrojavanje, get-or-insert-with, hes-tabela, if-let, or-default, into-values
docs: HashMap::entry | https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.entry
docs: Entry | https://doc.rust-lang.org/std/collections/hash_map/enum.Entry.html
docs: Izmena na osnovu stare vrednosti (knjiga) | https://doc.rust-lang.org/book/ch08-03-hash-maps.html#updating-a-value-based-on-the-old-value
---
## Problem koji rešava

Čest posao sa [mapom](pojam:hashmap) glasi: ako ključ postoji, promeni vrednost, a ako ne postoji, upiši početnu. Bez `entry` to su dve pretrage:

```rust
use std::collections::HashMap;

let mut count: HashMap<&str, i32> = HashMap::new();
for word in ["foo", "bar", "foo"] {
    if let Some(n) = count.get_mut(word) {
        *n += 1;
    } else {
        count.insert(word, 1);   // heš se računa drugi put
    }
}
assert_eq!(count["foo"], 2);
```

Sa `entry` je jedan red i jedna pretraga:

```rust
use std::collections::HashMap;

let mut count = HashMap::new();
for word in ["foo", "bar", "foo"] {
    *count.entry(word).or_insert(0) += 1;
}
assert_eq!(count["foo"], 2);
assert_eq!(count["bar"], 1);
```

## Kako se čita

Izraz ima tri dela:

1. `count.entry(word)` nađe **mesto** za ključ, popunjeno ili prazno.
2. `.or_insert(0)` popuni mesto nulom ako je prazno, i u oba slučaja vrati `&mut` na vrednost.
3. `*… += 1` kroz tu referencu menja broj u samoj mapi.

Zvezdica je obavezna, jer se povećava broj, a ne referenca.

## Ostale metode

| Metoda | Ako je prazno | Ako je popunjeno |
|---|---|---|
| `or_insert(v)` | upiše `v` | ništa |
| `or_insert_with(\|\| …)` | izračuna i upiše | ništa, i ne računa |
| `or_default()` | upiše podrazumevanu vrednost | ništa |
| `and_modify(\|v\| …)` | ništa | izmeni |

`or_insert_with` je za vrednosti koje je skupo napraviti. `or_default` je zgodan za spiskove:

```rust
use std::collections::HashMap;

let mut by_length: HashMap<usize, Vec<&str>> = HashMap::new();
for word in ["kos", "lav", "orao"] {
    by_length.entry(word.len()).or_default().push(word);
}
assert_eq!(by_length[&3], ["kos", "lav"]);
assert_eq!(by_length[&4], ["orao"]);
```

`and_modify` i `or_insert` mogu da se spoje. Tada je početna vrednost odvojena od izmene:

```rust
use std::collections::HashMap;

let mut best = HashMap::from([("ana", 7)]);
for (name, points) in [("ana", 9), ("iva", 4)] {
    best.entry(name)
        .and_modify(|old| *old = points.max(*old))
        .or_insert(points);
}
assert_eq!(best["ana"], 9);
assert_eq!(best["iva"], 4);
```

Više o podrazumevanim vrednostima je na stranici [or_default](pojam:or-default).

## Redni broj za novu reč

Pošto `or_insert` vraća vrednost koja **sada** stoji u mapi, može da se iskoristi za dodelu brojeva:

```rust
use std::collections::HashMap;

let mut ids = HashMap::new();
let mut coded = Vec::new();
for word in ["foo", "bar", "foo", "the"] {
    let next = ids.len();
    coded.push(*ids.entry(word).or_insert(next));
}
assert_eq!(coded, [0, 1, 0, 2]);
```

`next` mora da se izračuna ranije. Dok traje `ids.entry(…)`, mapa je pozajmljena za izmenu, pa `ids.len()` unutar istog izraza ne prolazi:

```rust,compile_fail
use std::collections::HashMap;

let mut ids = HashMap::new();
ids.entry("foo").or_insert(ids.len()); // greška: mapa je već pozajmljena
```

Ovako se u zadatku 30 [reči prevode u brojeve](problem:0030#brojevi), samo što je sledeći broj dužina drugog niza, pa sukoba nema.

## Ključ se predaje

`entry` uzima ključ u vlasništvo, jer će možda morati da ga upiše. Za `HashMap<String, _>` to znači da se za svaki upit pravi `String`, i kad je ključ već unutra. Ako je većina ključeva već u mapi, `get_mut` sa `&str` je jeftiniji. Kad su ključevi pogledi, kao `&str` ili `&[u8]`, taj problem ne postoji.

## Na šta paziti

- **Upit koji ne treba da upiše.** `entry(x).or_insert(0)` za nepoznat ključ ostavlja nulu u mapi. Za samo čitanje služi `get`.
- **`or_insert(skupo())`** računa vrednost uvek, i kad nije potrebna. Tada ide `or_insert_with`.
- **Isto postoji i za druge strukture:** `BTreeMap` ima `entry`, a `Option` ima [get_or_insert_with](pojam:get-or-insert-with).
