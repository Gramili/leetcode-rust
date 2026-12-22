---
title: take_if
summary: Uzmi vrednost iz Option samo ako ispunjava uslov, a inače je ostavi gde jeste.
related: take, mut-option, is-some-and-i-is-none-or, option-box, while-let, as-mut-i-as-ref
docs: Option::take_if | https://doc.rust-lang.org/std/option/enum.Option.html#method.take_if
docs: Option::take | https://doc.rust-lang.org/std/option/enum.Option.html#method.take
---
## Šta radi

[take](pojam:take) uvek isprazni `Option` i vrati sadržaj. `take_if` prvo pita uslov:

```rust
let mut ticket = Some(7);

assert_eq!(ticket.take_if(|n| *n > 10), None); // uslov ne važi
assert_eq!(ticket, Some(7)); // ništa nije uzeto

assert_eq!(ticket.take_if(|n| *n < 10), Some(7));
assert_eq!(ticket, None);
```

| Pre | Uslov | Vraća | Ostaje |
|---|---|---|---|
| `Some(x)` | važi | `Some(x)` | `None` |
| `Some(x)` | ne važi | `None` | `Some(x)` |
| `None` | ne ispituje se | `None` | `None` |

## Čemu služi

Bez ove metode su to dva koraka: pogledaj, pa uzmi. U drugom se mora ponovo tvrditi ono što je prvi već utvrdio:

```rust
let mut slot = Some(String::from("višak"));

let mut taken = None;
if slot.as_ref().is_some_and(|text| text.len() > 3) {
    taken = slot.take();
}
assert_eq!(taken.as_deref(), Some("višak"));

// Isto, u jednom koraku.
let mut slot = Some(String::from("višak"));
let taken = slot.take_if(|text| text.len() > 3);
assert_eq!(taken.as_deref(), Some("višak"));
assert_eq!(slot, None);
```

## Izbacivanje čvorova iz liste

Kod povezanih lista se stalno radi baš to: izvadi sledeći čvor, ali samo ako je višak. Uz `while let` nastaje kratka petlja:

```rust
use leetcode_types::{list_from, list_to_vec};

// Posle svakog čvora izbaci one koji su mu jednaki.
let mut head = list_from(&[5, 5, 5, 8]);
let first = head.as_mut().unwrap();
let val = first.val;
while let Some(copy) = first.next.take_if(|next| next.val == val) {
    // Na mesto izvađenog dolazi ono što je bilo iza njega.
    first.next = copy.next;
}
assert_eq!(list_to_vec(&head), [5, 8]);
```

```niz
gleda se drugi čvor | [5]:first -> (5) -> 5 -> 8
izbačen, gleda se sledeći | [5]:first -> (5) -> 8
8 nije isto, ostaje | [5]:first -> {8}
```

Petlja staje iz dva razloga: sledećeg čvora nema, ili je drugačiji. U oba slučaja `take_if` vraća `None`, pa ih ne treba razlikovati. Ovako rade izabrana rešenja zadataka [Remove Duplicates from Sorted List](problem:0083#u_mestu), [Remove Duplicates from Sorted List II](problem:0082#u_mestu) i [Remove Linked List Elements](problem:0203#mesto).

## Uslov dobija promenljivu referencu

Zatvorenje prima `&mut T`, pa sme i da promeni vrednost dok odlučuje. To je korisno za brojače:

```rust
let mut lives = Some(2);
let lose = |n: &mut i32| {
    *n -= 1;
    *n == 0
};
assert_eq!(lives.take_if(lose), None); // ostaje jedan
assert_eq!(lives, Some(1));
assert_eq!(lives.take_if(lose), Some(0)); // potrošeno
assert_eq!(lives, None);
```

## Srodno

- `Option::filter` pita isto, ali preuzima ceo `Option` i vrednost koja ne prođe **baci**. `take_if` je ostavi.
- [peekable](pojam:peekable) ima `next_if`, što je ista misao nad iteratorom: uzmi sledeći samo ako odgovara.
- Za `Vec` postoji `pop_if`, koji skida poslednji element ako ispunjava uslov.

## Na šta paziti

- **Verzija Rusta.** Metoda postoji od verzije 1.80. U starijem izdanju se piše sa `is_some_and` i `take`.
- **Pozajmice u uslovu.** Dok uslov radi, `Option` je pozajmljen. Ako uslov koristi podatak iz iste strukture, najlakše je prvo ga prepisati u promenljivu, kao `val` u primeru.
- **Promena bez uzimanja.** Ako uslov izmeni vrednost i vrati `false`, izmena ostaje.
