---
title: Dummy head node
serbian: Čuvar na početku liste
summary: Lažni čvor ispred prvog, zbog kog početak liste prestaje da bude poseban slučaj.
related: povezana-lista, mut-option, dodavanje-na-kraj-liste, option-insert, izmena-u-mestu, spajanje-sortiranih-nizova
---
## Problem koji rešava

Da bi se iz povezane liste izbacio čvor, menja se veza **ispred** njega. Za svaki čvor u sredini to je polje `next` prethodnog. Prvi čvor prethodnog nema, pa bi za njega trebao poseban kod:

- ako je višak prvi čvor, menja se sama promenljiva `head`;
- ako je višak bilo koji drugi, menja se `next` njegovog prethodnika.

Isto je i kod dodavanja na kraj. Dok je lista prazna, poslednjeg čvora nema, pa prvo dodavanje mora da se piše drugačije. Takve grane se lako zaborave, a greška se vidi samo na određenim ulazima.

## Ideja

Ispred liste se stavi jedan izmišljen čvor. Zovu ga čuvar, stražar ili lažni čvor (engleski: *sentinel*, *dummy node*). Njegova vrednost se nikad ne čita. Važno je samo da postoji:

```niz
bez čuvara | [1]:prvi -> 2 -> 3
sa čuvarem | ~0:čuvar -> [1] -> 2 -> 3
```

Sada **svaki** pravi čvor ima prethodnog, a lista uvek ima poslednji čvor, makar to bio sam čuvar. Posebnih slučajeva nema. Na kraju se vrati ono što je iza čuvara.

## Građenje liste

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

type List = Option<Box<ListNode>>;

/// Ostavlja samo parne vrednosti, istim redom.
fn keep_even(mut head: List) -> List {
    let mut guard = ListNode::new(0);
    let mut last = &mut guard;
    while let Some(mut node) = head {
        head = node.next.take();
        if node.val % 2 == 0 {
            // Uvek isti red, i za prvi i za svaki sledeći čvor.
            last = last.next.insert(node);
        }
    }
    guard.next
}

assert_eq!(list_to_vec(&keep_even(list_from(&[3, 4, 7, 8]))), [4, 8]);
assert_eq!(keep_even(list_from(&[1, 3])), None); // ništa iza čuvara
```

```niz
početak | ~0:last
posle 4 | ~0 -> {4}:last
posle 8 | ~0 -> 4 -> {8}:last
```

Tako radi treće rešenje zadatka [Remove Duplicates from Sorted List II](problem:0082#cuvar), gde u rezultat ulaze samo vrednosti koje se ne ponavljaju, i treće rešenje zadatka [Remove Linked List Elements](problem:0203#cuvar).

## Izbacivanje iz postojeće liste

Čuvar može da se zakači i ispred liste koja već postoji. Tada se uvek gleda **sledeći** čvor, a stoji se na njegovom prethodniku:

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

type List = Option<Box<ListNode>>;

fn remove_all(head: List, value: i32) -> List {
    let mut guard = Box::new(ListNode { val: 0, next: head });
    let mut previous = &mut guard;
    while let Some(node) = previous.next.take() {
        if node.val == value {
            // Preskoči čvor. previous ostaje gde je.
            previous.next = node.next;
        } else {
            // Vrati čvor na mesto i pređi na njega.
            previous = previous.next.insert(node);
        }
    }
    guard.next
}

assert_eq!(list_to_vec(&remove_all(list_from(&[4, 4, 2, 4]), 4)), [2]);
assert_eq!(remove_all(list_from(&[4, 4]), 4), None);
```

## Ima li u Rustu bolji način

Često ima. Uloga čuvara je da početak liste pretvori u „nečije polje `next`“. U Rustu se isto postiže ako se pamti referenca na **mesto** u kom čvor stoji, a ne na čvor. Promenljiva `head` i polje `next` su istog tipa, `Option<Box<ListNode>>`, pa ista referenca može da pokazuje i na jedno i na drugo:

| | Čuvar | Referenca na mesto |
|---|---|---|
| Šta se pamti | prethodni čvor | mesto u kom stoji tekući |
| Dodatni čvor | jedan | nijedan |
| Početak liste | `guard.next` | sama promenljiva `head` |
| Gde se sreće | u svim jezicima | pre svega u Rustu i jeziku C |

Druga mogućnost je opisana na stranici [&mut Option](pojam:mut-option), a obe se porede u zadatku [82](problem:0082#poredjenje). Čuvar ipak vredi znati: svi ga prepoznaju, i ponekad je kod sa njim kraći.

## Van povezanih lista

Isti trik postoji svuda gde ivica pravi poseban slučaj:

- **Niz sa nulom na početku.** [Prefiksni zbirovi](pojam:prefiksni-zbirovi) imaju jedno mesto više, pa deo od samog početka nije izuzetak.
- **Zamišljen red iznad tabele.** Kod [kretanja po mreži](pojam:kretanje-po-mrezi) prvi red tabele onda nije poseban.
- **Visina nula na kraju** kod [monotonog steka](pojam:monotoni-stek) natera stek da se isprazni bez dodatne petlje.

## Zamke

- **Vraćanje samog čuvara.** Rezultat je `guard.next`. Ko vrati čuvara, dobije listu sa suvišnom nulom na početku.
- **Čitanje njegove vrednosti.** Nula u čuvaru nije podatak. Ako se `previous.val` poredi sa sledećim čvorom, lista koja stvarno počinje nulom daje pogrešan rezultat.
- **Zaboravljeno „ostani gde si“.** Posle izbacivanja se `previous` ne pomera, jer je iza njega sada nov, neproveren čvor.

## Kada ne treba

Ako prvi čvor sigurno ostaje, čuvar je suvišan. U zadatku [Remove Duplicates from Sorted List](problem:0083#u_mestu) iz svake grupe ostaje baš prvi čvor, pa se početak liste nikad ne menja. Ne treba ni kod [rekurzije](pojam:rekurzija), jer funkcija vraća nov početak, a pozivalac ga upiše gde treba.
