---
title: &mut Option
summary: Promenljiva referenca na mesto koje može biti prazno. Glavni alat za izmenu povezanih lista.
related: option-box, dodavanje-na-kraj-liste, get-or-insert-with, option-insert, as-mut-i-as-ref, cuvar-na-pocetku-liste, take-if, mem-replace
docs: Option | https://doc.rust-lang.org/std/option/enum.Option.html
docs: Promenljive reference (knjiga) | https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html#mutable-references
---
## Referenca na mesto, a ne na čvor

Kad se ide kroz listu koju treba menjati, postoje dve mogućnosti za ono što se pamti:

- `&mut ListNode`: referenca na **čvor**;
- `&mut Option<Box<ListNode>>`: referenca na **mesto** u kom čvor može, a ne mora da stoji.

Druga je jača. Kroz nju može da se promeni čvor, ali i da se na prazno mesto doda nov ili da se postojeći ukloni. Kroz prvu se sam čvor ne može ukloniti, jer se do mesta u kom on stoji više ne može doći.

```niz
slot je na drugom čvoru | 2 -> [4]:slot -> 9
slot je na kraju | 2 -> 4 -> 9 -> _:slot
```

## Prolazak sa izmenom

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

/// Dodaje vrednost na kraj liste.
fn push_back(list: &mut Option<Box<ListNode>>, value: i32) {
    let mut slot = list;
    while let Some(node) = slot {
        slot = &mut node.next;
    }
    *slot = Some(Box::new(ListNode::new(value)));
}

let mut list = list_from(&[2, 4]);
push_back(&mut list, 9);
assert_eq!(list_to_vec(&list), [2, 4, 9]);

let mut empty = None;
push_back(&mut empty, 7); // prazna lista nije poseban slučaj
assert_eq!(list_to_vec(&empty), [7]);
```

Početak liste i polje `next` bilo kog čvora su istog tipa. Zato isti kod radi i za prvi čvor i za prazan ulaz, i lažni prvi čvor nije potreban.

## Uklanjanje čvora

Pošto držimo mesto, uklanjanje je samo upis drugačijeg sadržaja: umesto čvora dolazi njegov ostatak. To je izabrano rešenje zadatka [Remove Linked List Elements](problem:0203#mesto), tamo napisano kraće, sa [take_if](pojam:take-if).

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

fn remove_all(mut head: Option<Box<ListNode>>, value: i32) -> Option<Box<ListNode>> {
    let mut slot = &mut head;
    while slot.is_some() {
        if slot.as_ref().unwrap().val == value {
            // Preskoči čvor. slot ostaje gde je, jer je na njemu sada sledeći.
            *slot = slot.take().unwrap().next;
        } else {
            slot = &mut slot.as_mut().unwrap().next;
        }
    }
    head
}

assert_eq!(list_to_vec(&remove_all(list_from(&[4, 2, 4, 4]), 4)), [2]);
```

Petlja ovde namerno koristi `is_some` i `unwrap`. Oblik `while let Some(node) = slot` bi držao čvor pozajmljenim, pa u istom krugu ne bi smelo da se piše u `*slot`. To je poznato ograničenje trenutne provere pozajmica.

## Dodela referenci ili dodela kroz nju

Ova dva reda liče, a rade potpuno različito:

| Zapis | Značenje |
|---|---|
| `slot = &mut node.next` | Pomeri se: referenca sada pokazuje na drugo mesto |
| `*slot = None` | Promeni sadržaj mesta na koje pokazuje |

Zvezdica znači „ono na šta pokazuje“. Bez nje se menja samo to kuda se gleda, a lista ostaje ista.

## Zašto samo jedna

U svakom trenutku sme da postoji samo jedna promenljiva referenca na isto mesto. Zato se u petlji stara referenca „troši“ da bi nastala nova, za jedan čvor dalje. Deluje strogo, ali isključuje čitavu klasu grešaka u kojima dva dela programa istovremeno menjaju istu listu.

Primene: [Add Two Numbers, izmena u mestu](problem:0002#u_mestu), [dodavanje na kraj liste](pojam:dodavanje-na-kraj-liste), [uklanjanje n-tog čvora od kraja](problem:0019#dva_prolaza), [zamena parova](problem:0024#u_mestu) i [izbacivanje cele grupe čvorova](problem:0082#u_mestu).
