---
title: get_or_insert_with
summary: Daj ono što je unutra, a ako je prazno, prvo napravi novu vrednost.
related: option-insert, mut-option, izmena-u-mestu, hashmap, or-default
docs: Option::get_or_insert_with | https://doc.rust-lang.org/std/option/enum.Option.html#method.get_or_insert_with
---
## Šta radi

Metoda nad `Option` koja uvek vrati promenljivu referencu na vrednost. Ako vrednost postoji, vraća nju. Ako ne postoji, pozove zadatu funkciju, rezultat upiše, pa vrati referencu na njega.

```rust
let mut empty: Option<i32> = None;
*empty.get_or_insert_with(|| 0) += 5;
assert_eq!(empty, Some(5)); // napravljena je nula, pa uvećana

let mut full = Some(10);
*full.get_or_insert_with(|| 0) += 5;
assert_eq!(full, Some(15)); // funkcija nije ni pozvana
```

Kod posle poziva zato ne mora da zna koji se od dva slučaja desio. To je i glavna korist: nestaje grananje.

## Primer iz zadatka

U [Add Two Numbers](problem:0002#u_mestu) se zbir upisuje u čvorove prve liste. Kad je ona kraća, čvorova ponestane. Umesto dva slučaja, piše se jedan red:

```niz
čvor postoji | 2 -> [4]:slot -> 9
kraj liste, dodaje se 0 | 2 -> 4 -> 9 -> {0}:slot
```

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

/// Dodaje `extra` cifri na datom mestu; ako je lista kraća, dopuni je nulama.
fn add_at(list: &mut Option<Box<ListNode>>, position: usize, extra: i32) {
    let mut slot = list;
    for _ in 0..position {
        slot = &mut slot.get_or_insert_with(|| Box::new(ListNode::new(0))).next;
    }
    slot.get_or_insert_with(|| Box::new(ListNode::new(0))).val += extra;
}

let mut list = list_from(&[2, 4]);
add_at(&mut list, 1, 3);
add_at(&mut list, 3, 8);
assert_eq!(list_to_vec(&list), [2, 7, 0, 8]);
```

## Zašto funkcija, a ne gotova vrednost

Postoji i `get_or_insert(x)`, bez `_with`. Razlika je u tome **kada** vrednost nastaje. Argument funkcije se u Rustu računa pre poziva, pa bi `get_or_insert(Box::new(...))` zauzeo memoriju svaki put, i kad je mesto već popunjeno.

```rust
let mut created = 0;
let mut slot = Some(1);

slot.get_or_insert_with(|| { created += 1; 0 });
assert_eq!(created, 0); // vrednost postoji, ništa nije napravljeno

slot = None;
slot.get_or_insert_with(|| { created += 1; 0 });
assert_eq!(created, 1);
# assert_eq!(slot, Some(0));
```

Pravilo važi za celu standardnu biblioteku: uz nastavak `_with` ili `_else` ide funkcija koja se poziva samo po potrebi. Tako rade i `unwrap_or_else` i `or_insert_with`. Za proste vrednosti, kao što je broj 0, razlike nema, pa je dovoljna kraća verzija.

## Druga česta primena: izračunaj jednom

Ako je neki rezultat skup, može da se čuva u `Option` i izračuna tek kad prvi put zatreba:

```rust
struct Report {
    numbers: Vec<i32>,
    total: Option<i32>,
}

impl Report {
    fn total(&mut self) -> i32 {
        let numbers = &self.numbers;
        *self.total.get_or_insert_with(|| numbers.iter().sum())
    }
}

let mut report = Report { numbers: vec![3, 8, 11], total: None };
assert_eq!(report.total(), 22); // računa
assert_eq!(report.total(), 22); // samo čita
```

## Isto za mape

`HashMap` ima istu ideju pod drugim imenom: `entry(key).or_insert_with(f)`. Opisana je na stranici [HashMap](pojam:hashmap).
