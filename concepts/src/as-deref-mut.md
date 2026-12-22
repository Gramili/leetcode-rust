---
title: as_deref_mut
summary: Iz Option<Box<T>> pravi Option<&mut T>, pa se kroz listu ide preko reference bez preuzimanja vlasništva.
related: as-mut-i-as-ref, option-box, mut-option, take, preskakanje-cvora
docs: Option::as_deref_mut | https://doc.rust-lang.org/std/option/enum.Option.html#method.as_deref_mut
docs: Option::as_deref | https://doc.rust-lang.org/std/option/enum.Option.html#method.as_deref
---
## Problem koji rešava

Čvor liste ima polje `next: Option<Box<ListNode>>`. Kad se kroz listu ide preko reference, a treba da se menja sledeći čvor, potreban je `Option<&mut ListNode>`. Ako se radi `as_mut()`, dobija se `Option<&mut Box<ListNode>>`, pa je tip Box u sredini i ponekad smeta. `as_deref_mut` skida taj `Box` i daje referencu na sam čvor.

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

let mut head = list_from(&[1, 2, 3]);
// Referenca na drugi čvor, bez preuzimanja vlasništva.
let first: &mut ListNode = head.as_deref_mut().unwrap();
let second = first.next.as_deref_mut().unwrap();
second.val = 20;
assert_eq!(list_to_vec(&head), vec![1, 20, 3]);
```
## Kako radi

- `as_deref` i `as_deref_mut` prolaze kroz `Option<T>` gde je `T` pokazivač (`Box`, `Rc`, `&`) i daju `Option` sa referencom na sadržaj.
- Vlasništvo ostaje u listi. Samo se dobija privremena referenca koja važi dok je lista tu.

## Zašto je tačno

Tip `Option<Box<T>>` se preko `as_deref_mut` pretvara u `Option<&mut T>`, što je isto što bi `Option::as_mut` dao, ali bez dodatnog nivoa `&mut Box<T>`. Zato se ista funkcija može pisati za čvor i za `&mut`, bez prebacivanja tipova.

## Složenost

Nema troška u vremenu ni memoriji: poziv je preoblikovanje referenci, bez kopiranja.

## Kada ne pomaže

- Kad treba sam `Box` (na primer da se preuzme vlasništvo). Tada su `take` ili `as_mut` pravi izbor.
- Kad se u jednom izrazu drže dve reference iz istog čvora: borrow checker to ne dozvoljava.

## Zamke

- `as_deref_mut` na `None` daje `None`; posle `unwrap` treba biti siguran da lista ima čvor.
- Pri hodanju u petlji (`cur = cur.next.as_deref_mut().unwrap()`) referenca se pomera, pa se kasniji pristup prethodnom čvoru ne može.

## Gde se vidi

U zadatku 237, [pomeranje vrednosti](problem:0237#pomeranje) prolazi kroz listu upravo ovako. Ista ideja, sa `as_mut`, stoji i u [Option::as_mut i as_ref](pojam:as-mut-i-as-ref).
