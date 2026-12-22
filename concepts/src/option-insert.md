---
title: Option::insert
summary: Upiši vrednost u Option i odmah dobij promenljivu referencu na nju.
related: get-or-insert-with, mut-option, dodavanje-na-kraj-liste, cuvar-na-pocetku-liste
docs: Option::insert | https://doc.rust-lang.org/std/option/enum.Option.html#method.insert
---
## Šta radi

Posle običnog upisa `slot = Some(x)` do vrednosti opet mora da se dođe kroz proveru, iako je jasno da postoji. `insert` spaja ta dva koraka: upiše vrednost i vrati referencu na nju.

```rust
let mut slot = None;

let value = slot.insert(5);
*value += 1; // menja se ono što je upisano

assert_eq!(slot, Some(6));
```

Ako je nešto već bilo unutra, biće zamenjeno, a stara vrednost se oslobađa.

## Zašto je korisno kod lista

Pri gradnji liste posle svakog dodatog čvora treba preći na **njegovo** polje `next`. Bez `insert` je za to potreban `unwrap`:

```rust
use leetcode_types::{ListNode, list_to_vec};

let mut head = None;
let mut tail = &mut head;
for value in [7, 0, 4] {
    *tail = Some(Box::new(ListNode::new(value)));
    tail = &mut tail.as_mut().unwrap().next;
}
assert_eq!(list_to_vec(&head), [7, 0, 4]);
```

Sa `insert` je to jedan red i nema ničega što bi moglo da pukne:

```rust
use leetcode_types::{ListNode, list_to_vec};

let mut head = None;
let mut tail = &mut head;
for value in [7, 0, 4] {
    tail = &mut tail.insert(Box::new(ListNode::new(value))).next;
}
assert_eq!(list_to_vec(&head), [7, 0, 4]);
```

Red se čita iznutra ka spolja:

1. `Box::new(ListNode::new(value))` napravi čvor.
2. `tail.insert(...)` ga upiše na prazno mesto i vrati referencu na njega.
3. `.next` je njegovo polje, koje je još prazno.
4. `&mut` uzima referencu na to polje, i to je novi `tail`.

## Srodne metode

| Metoda | Ako je prazno | Ako je popunjeno | Vraća |
|---|---|---|---|
| `insert(x)` | Upiše `x` | Zameni sa `x` | `&mut T` |
| `get_or_insert(x)` | Upiše `x` | Ne dira | `&mut T` |
| `get_or_insert_with(f)` | Upiše `f()` | Ne dira | `&mut T` |
| `replace(x)` | Upiše `x` | Zameni sa `x` | Staru vrednost |

Razlika između `insert` i `get_or_insert` je dakle u tome šta se dešava kad vrednost već postoji:

```rust
let mut a = Some(1);
let mut b = Some(1);

a.insert(9);
b.get_or_insert(9);

assert_eq!(a, Some(9)); // zamenjeno
assert_eq!(b, Some(1)); // ostalo staro
# a.take(); b.take();
```

## Na šta paziti

- Ne mešaj sa `HashMap::insert`. Ta metoda vraća staru vrednost, a ne referencu na novu.
- Kompajler upozorava ako se rezultat `insert` ne iskoristi. Ako ti referenca ne treba, običan upis `slot = Some(x)` je jasniji.

Korak po korak, u zadatku: [Add Two Numbers, nova lista u petlji](problem:0002#nova_lista).

Vraćena referenca se koristi i u zadatku [Swap Nodes in Pairs](problem:0024#u_mestu).
