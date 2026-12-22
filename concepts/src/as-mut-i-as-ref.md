---
title: as_mut and as_ref
summary: Od reference na Option prave Option sa referencom, pa se do sadržaja dolazi bez iznošenja.
related: mut-option, option-box, take, if-let
docs: Option::as_mut | https://doc.rust-lang.org/std/option/enum.Option.html#method.as_mut
docs: Option::as_ref | https://doc.rust-lang.org/std/option/enum.Option.html#method.as_ref
---
## Problem koji rešavaju

`Option<T>` je vlasnik onoga što je u njemu. Metode kao `unwrap` i `map` ga zato **troše**: vrednost izlazi napolje, a `Option` više ne postoji. To je u redu kad je on tvoj. Ali često imaš samo referencu na njega, na primer na polje `next` u čvoru liste. Iz tuđeg se vrednost ne može izneti:

```rust,compile_fail
struct Node { name: String }

fn name_length(slot: &Option<Node>) -> usize {
    slot.unwrap().name.len() // greška: unwrap bi izneo čvor iz reference
}
```

Potreban je samo pogled na sadržaj, a ne sam sadržaj. Baš to prave ove dve metode:

| Metoda | Od | Pravi |
|---|---|---|
| `as_ref` | `&Option<T>` | `Option<&T>` |
| `as_mut` | `&mut Option<T>` | `Option<&mut T>` |

Referenca se „premesti“ sa omotača na sadržaj. Dobijen `Option` je nov i tvoj je, pa sme da se potroši. U njemu je samo adresa, i ništa se ne kopira.

```rust
struct Node { name: String }

fn name_length(slot: &Option<Node>) -> usize {
    slot.as_ref().unwrap().name.len()
}

let slot = Some(Node { name: "Ana".to_string() });
assert_eq!(name_length(&slot), 3);
assert!(slot.is_some()); // čvor je i dalje na svom mestu
```

## as_mut: izmena bez vađenja

```rust
let mut score = Some(10);

if let Some(value) = score.as_mut() {
    *value += 5; // menja broj unutar Option
}
assert_eq!(score, Some(15));
```

Za razliku od [take](pojam:take), mesto nijednog trenutka nije prazno. `take` iznosi vrednost, a `as_mut` samo dozvoljava da se ona promeni.

## Kretanje kroz povezanu listu

Najčešća primena u LeetCode zadacima je korak napred kroz listu koja se menja:

```rust
use leetcode_types::{list_from, list_to_vec};

let mut head = list_from(&[4, 7, 1]);

let mut slot = &mut head;
for _ in 0..2 {
    slot = &mut slot.as_mut().unwrap().next;
}

// slot je sada mesto u kom stoji čvor 1.
slot.as_mut().unwrap().val = 9;
assert_eq!(list_to_vec(&head), [4, 7, 9]);
```

Izraz se čita sleva nadesno:

1. `slot` je `&mut Option<Box<ListNode>>`, dakle mesto;
2. `.as_mut()` daje `Option<&mut Box<ListNode>>`;
3. `.unwrap()` daje `&mut Box<ListNode>`, dakle pristup čvoru;
4. `.next` je njegovo polje, a `&mut` ispred svega daje novo mesto.

Isti red stoji u zadatku 19, u sceni [Dva prolaza](problem:0019#dva_prolaza). Zašto se pamti mesto, a ne čvor, objašnjava [&mut Option](pojam:mut-option).

## Kada nisu potrebne

Obrazac `if let` i `while let` radi isto sam od sebe. Kad se referenca na `Option` poredi sa `Some(x)`, `x` automatski postaje referenca:

```rust
let name = Some(String::from("Ana"));
let slot = &name;

if let Some(text) = slot { // text je &String, bez as_ref
    assert_eq!(text.len(), 3);
}
assert!(name.is_some());
```

Metode su zato potrebne uglavnom kad se nastavlja **lancem poziva**: `unwrap`, `map`, `and_then`, ili sa znakom `?`.

```rust
let name: Option<String> = Some("Ana".to_string());
let length = name.as_ref().map(|text| text.len());
assert_eq!(length, Some(3));
assert_eq!(name.as_deref(), Some("Ana")); // name i dalje postoji
```

Bez `as_ref` bi `map` potrošio `name`, pa poslednji red ne bi mogao da se prevede.

## as_deref: još jedan korak dublje

Kad je unutra nešto što i samo pokazuje na podatke, kao `Box<T>` ili `String`, `as_ref` daje referencu na omotač, a `as_deref` na ono iza njega:

| Početni tip | `as_ref` | `as_deref` |
|---|---|---|
| `Option<String>` | `Option<&String>` | `Option<&str>` |
| `Option<Box<ListNode>>` | `Option<&Box<ListNode>>` | `Option<&ListNode>` |

Za izmenu postoji i `as_deref_mut`. Više o tome je na stranici [Option<Box<T>>](pojam:option-box).

## Zamke

- **`unwrap` i dalje može da prekine program.** `as_mut` ne proverava da li nečega ima. Bez garancije iz zadatka koristi `if let` ili `?`.
- **`clone` umesto `as_ref`.** Kompajler ponekad predloži kopiranje. Za listu to znači kopiju svih čvorova, a dovoljan je pogled.
- **Dve promenljive reference.** Dok postoji referenca dobijena iz `as_mut`, izvorni `Option` se ne sme dirati.
