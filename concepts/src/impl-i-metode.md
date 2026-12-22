---
title: impl and methods
serbian: impl i metode
summary: Struktura dobija svoje funkcije: konstruktor new i metode koje rade nad self.
related: zivotni-vek, impl-fn, lru-kes, option-box
docs: Knjiga: metode | https://doc.rust-lang.org/book/ch05-03-method-syntax.html
docs: Ključna reč impl | https://doc.rust-lang.org/std/keyword.impl.html
docs: Ključna reč Self | https://doc.rust-lang.org/std/keyword.SelfTy.html
---
## Šta radi

`struct` opisuje podatke, a `impl` blok daje funkcije koje im pripadaju. Funkcija u `impl` čiji je prvi parametar `self` je **metoda** i poziva se tačkom: `cache.get(1)`. Funkcija bez `self`, kao `new`, je pridružena funkcija i poziva se sa `::`.

```rust
struct Counter {
    count: u32,
    limit: u32,
}

impl Counter {
    fn new(limit: u32) -> Self {
        Counter { count: 0, limit }
    }
    fn is_full(&self) -> bool {
        self.count == self.limit
    }
    fn add(&mut self) -> bool {
        if self.is_full() {
            return false;
        }
        self.count += 1;
        true
    }
}

let mut c = Counter::new(2);
assert!(c.add() && c.add());
assert!(!c.add());
assert!(c.is_full());
```

`Self` u `impl` bloku je ime same strukture. `new` nije posebna reč u Rustu, nego običaj za konstruktor.

## &self, &mut self i self

| prvi parametar | znači | primer |
|---|---|---|
| `&self` | metoda samo čita | `is_full` |
| `&mut self` | metoda menja polja | `add` |
| `self` | metoda uzima strukturu i troši je | `into_iter` |

Kompajler traži najblaže što je dovoljno: metoda koja menja polje mora da ima `&mut self`, a pozivalac zato mora da ima promenljivu `let mut`.

## Na LeetCode-u: zadaci sa klasom

Većina zadataka je jedna funkcija u `impl Solution`. Zadaci sa klasom (LRU Cache, Min Stack, Trie) daju kostur strukture, a LeetCode sam poziva njene metode, redom iz ulaza. Kostur u Rustu ponekad piše `&self` i za metodu koja mora da menja stanje, uz napomenu da sme da se promeni u `&mut self`. To se i radi: inače bi stanje moralo u `RefCell`.

Pomoćne metode bez `pub` smeju da stoje u istom `impl`. Pravilo „pomoćna funkcija ide unutar glavne“ važi samo za `impl Solution`, gde bi ona postala metoda i tražila `Self::`.

## Pozajmice među poljima

U metodi sa `&mut self` mogu se istovremeno pozajmiti **različita polja**: jedno za čitanje, drugo za pisanje. Kroz pomoćnu metodu to ne ide, jer ona pozajmljuje ceo `self`:

```rust
use std::collections::HashMap;

struct Cache {
    values: HashMap<i32, u32>,
    log: Vec<i32>,
}

impl Cache {
    fn clean(&mut self) {
        let values = &self.values; // čita jedno polje
        self.log.retain(|k| values.contains_key(k)); // a menja drugo
    }
}

let mut c = Cache { values: HashMap::from([(1, 0)]), log: vec![1, 2, 1] };
c.clean();
assert_eq!(c.log, [1, 1]);
```

## Zamke

- Polje se iz metode čita kao `self.count`, a ne samo `count`. Bez `self.` je to druga, lokalna promenljiva.
- Metoda sa `&mut self` se ne može pozvati dok postoji druga pozajmica iste strukture, npr. referenca dobijena iz `self.values.get`. Pre poziva vrednost treba kopirati: `let Some(&v) = self.values.get(&k) else ...`.

Na delu, sa četiri različite strukture iza istog `impl LRUCache`: [LRU Cache](problem:0146#lista).
