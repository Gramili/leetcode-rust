---
title: into_values
summary: Potroši mapu i preda njene vrednosti u vlasništvo, bez kopiranja.
related: hashmap, or-default, entry, clone, vec
docs: HashMap::into_values | https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.into_values
docs: HashMap::into_keys | https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.into_keys
docs: BTreeMap::into_values | https://doc.rust-lang.org/std/collections/struct.BTreeMap.html#method.into_values
---
## Šta radi

Često [mapa](pojam:hashmap) služi samo usput: dok se nešto skuplja, ključ govori gde pripada. Kad je skupljanje gotovo, ključevi više nisu potrebni. `into_values` rastavi mapu, ključeve odbaci, a vrednosti preda:

```rust
use std::collections::HashMap;

let mut groups: HashMap<usize, Vec<String>> = HashMap::new();
for word in ["kos", "orao", "lav"] {
    groups.entry(word.len()).or_default().push(word.to_string());
}

let mut lists: Vec<Vec<String>> = groups.into_values().collect();
lists.sort();
assert_eq!(lists, [vec!["kos", "lav"], vec!["orao"]]);
```

Sele se samo spiskovi, dakle po tri broja za svaki. Slova reči ostaju gde su bila.

## Tri načina da se prođe kroz vrednosti

| Metoda | Daje | Mapa posle toga |
|---|---|---|
| `values()` | `&V` | ostaje ista |
| `values_mut()` | `&mut V` | ostaje, izmenjena |
| `into_values()` | `V` | ne postoji |

Reč `into` u imenu u celom Rustu znači isto: metoda uzima vrednost u vlasništvo i od nje pravi drugu. Posle poziva mapa ne može više da se koristi, i to prevodilac proverava:

```rust,compile_fail
use std::collections::HashMap;

let map = HashMap::from([(1, "a")]);
let values: Vec<&str> = map.into_values().collect();
println!("{}", map.len()); // greška: mapa je potrošena
```

## Zašto ne values

Sa `values()` se dobijaju reference. Za rezultat koji se vraća iz funkcije bi svaka vrednost morala da se [kopira](pojam:clone):

```rust
use std::collections::HashMap;

let map = HashMap::from([(1, vec![10, 20]), (2, vec![30])]);
let copied: usize = map.values().cloned().map(|list| list.len()).sum();
let moved: usize = map.into_values().map(|list| list.len()).sum();
assert_eq!(copied, moved); // isti rezultat, ali prvi red je kopirao sve spiskove
```

## Redosled

`HashMap` ne garantuje redosled, i on se menja od pokretanja do pokretanja. Ako je važan, postoje dva rešenja: rezultat se posle sortira, ili se od početka koristi `BTreeMap`, koji vrednosti daje po redosledu ključeva:

```rust
use std::collections::BTreeMap;

let map = BTreeMap::from([(3, 'c'), (1, 'a'), (2, 'b')]);
let values: Vec<char> = map.into_values().collect();
assert_eq!(values, ['a', 'b', 'c']);
```

## Na delu

U zadatku [Group Anagrams](problem:0049#broj_slova) je ključ broj slova u reči, a rezultat samo spiskovi reči. Poslednji red je `groups.into_values().collect()`.

## Srodno

- `into_keys()` radi isto za ključeve, a vrednosti odbaci.
- `for (key, value) in map` troši mapu i daje i jedno i drugo.
- `drain()` isprazni mapu, ali je ostavi, zajedno sa zauzetom memorijom, za sledeću upotrebu.

## Zamke

- **Test koji nekad prolazi.** Poređenje rezultata sa očekivanim spiskom zavisi od redosleda. Pre poređenja sortiraj oba.
- **Prolaz po praznim mestima.** Iterator obilazi ceo prostor mape, i prazna mesta. Za mapu kojoj je unapred rezervisano mnogo više nego što sadrži, to se oseti.
