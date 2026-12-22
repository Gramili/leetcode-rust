---
title: Appending to a list tail
serbian: Dodavanje na kraj liste
summary: Gradnja povezane liste od početka ka kraju, sa referencom na prazno mesto za sledeći čvor.
related: povezana-lista, mut-option, option-insert, option-box, spajanje-sortiranih-nizova, cuvar-na-pocetku-liste, stabilna-podela
---
## Problem

Dodavanje na **početak** povezane liste je lako: novi čvor pokazuje na dotadašnju listu. Ali tada elementi izlaze obrnutim redom. Kad rezultat nastaje redom, svaki novi čvor mora na **kraj**.

Ako se do kraja svaki put ide od početka, n dodavanja košta O(n²). Zato treba zapamtiti gde je kraj.

## Rešenje: pamti prazno mesto

Najzgodnije je pamtiti ne poslednji čvor, nego **mesto** u koje dolazi sledeći. To je na početku promenljiva `head`, a kasnije polje `next` poslednjeg čvora. Oba su tipa `Option<Box<ListNode>>` i oba su prazna, pa se prema njima postupa isto.

```niz
na početku | _:tail
posle 7 | {7} -> _:tail
posle 0 | 7 -> {0} -> _:tail
```

```rust
use leetcode_types::{ListNode, list_to_vec};

fn build(values: &[i32]) -> Option<Box<ListNode>> {
    let mut head = None;
    let mut tail = &mut head;
    for &value in values {
        // Upiši čvor na prazno mesto, pa pređi na njegovo polje next.
        tail = &mut tail.insert(Box::new(ListNode::new(value))).next;
    }
    head
}

assert_eq!(list_to_vec(&build(&[7, 0, 4])), [7, 0, 4]);
assert_eq!(build(&[]), None); // i prazan slučaj radi sam od sebe
```

Kako tačno radi `insert`, objašnjeno je na stranici [Option::insert](pojam:option-insert).

## Varijanta sa lažnim čvorom

U drugim jezicima se obično pravi lažni prvi čvor, da prvi pravi čvor ne bi bio poseban slučaj. To je [čuvar na početku liste](pojam:cuvar-na-pocetku-liste). Radi i u Rustu, i često se sreće u tuđim rešenjima:

```rust
use leetcode_types::{ListNode, list_to_vec};

fn build(values: &[i32]) -> Option<Box<ListNode>> {
    let mut dummy = ListNode::new(0);
    let mut last = &mut dummy;
    for &value in values {
        last.next = Some(Box::new(ListNode::new(value)));
        last = last.next.as_mut().unwrap();
    }
    dummy.next // sve osim lažnog čvora
}

assert_eq!(list_to_vec(&build(&[7, 0, 4])), [7, 0, 4]);
```

Prva verzija je kraća i nema `unwrap`, pa je ovde koristimo.

## Primena: spajanje sortiranih lista

Isti obrazac rešava [Merge Two Sorted Lists](problem:0021#cvor_po_cvor). Umesto novih čvorova, na kraj se prebacuju postojeći:

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

type List = Option<Box<ListNode>>;

fn merge(mut a: List, mut b: List) -> List {
    let mut head = None;
    let mut tail = &mut head;
    while let (Some(x), Some(y)) = (&a, &b) {
        // Iz liste sa manjim prvim elementom uzmi jedan čvor.
        let source = if x.val <= y.val { &mut a } else { &mut b };
        let mut node = source.take().unwrap();
        *source = node.next.take();
        tail = &mut tail.insert(node).next;
    }
    // Jedna lista je prazna, a ostatak druge se kači ceo.
    *tail = a.or(b);
    head
}

let merged = merge(list_from(&[1, 4, 6]), list_from(&[2, 3, 9]));
assert_eq!(list_to_vec(&merged), [1, 2, 3, 4, 6, 9]);
```

## Kada je druga strana bolja

Ako vrednosti ionako stižu od poslednje ka prvoj, dodavanje na početak je jednostavnije i nikakva referenca na kraj nije potrebna. Tako radi poslednji korak u [rešenju preko nizova](problem:0002#nizovi). Gradnja sa kraja, korak po korak, vidi se u [rešenju sa novom listom](problem:0002#nova_lista).
