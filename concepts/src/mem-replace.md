---
title: mem::replace
summary: Upisuje novu vrednost kroz referencu i vraća staru, pa na mestu nikad nema praznine.
related: mem-take, mem-swap, take, mut-option, povezana-lista
docs: std::mem::replace | https://doc.rust-lang.org/std/mem/fn.replace.html
docs: std::mem::take | https://doc.rust-lang.org/std/mem/fn.take.html
docs: Option::replace | https://doc.rust-lang.org/std/option/enum.Option.html#method.replace
---
## Šta radi

Prima promenljivu referencu na mesto i novu vrednost. Na mesto upiše novu, a staru vrati onome ko je pozvao:

```rust
use std::mem;

let mut name = String::from("Ana");
let old = mem::replace(&mut name, String::from("Iva"));

assert_eq!(old, "Ana");
assert_eq!(name, "Iva");
```

Ništa se ne kopira niti oslobađa. Vlasništvo nad starom vrednošću prelazi u `old`.

## Zašto je potrebna

Kroz referencu se vrednost ne može samo odneti, jer bi na njenom mestu ostala rupa:

```rust,compile_fail
fn steal(slot: &mut String) -> String {
    *slot // greška: ne može se izneti vrednost iza reference
}
```

Vlasnik tog mesta računa da u njemu uvek ima ispravne vrednosti. `replace` mu to i obezbedi, jer odmah ostavi zamenu. Obična dodela `*slot = nova` je takođe dozvoljena, ali ona staru vrednost **baci**.

```rust
fn steal(slot: &mut String) -> String {
    std::mem::replace(slot, String::from("(prazno)"))
}

let mut text = String::from("poruka");
assert_eq!(steal(&mut text), "poruka");
assert_eq!(text, "(prazno)");
```

## Vađenje čvora iz liste

Kad se iz povezane liste vadi čvor, na njegovo mesto treba da dođe ostatak liste, a sam čvor treba sačuvati. To je baš jedan poziv:

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

type List = Option<Box<ListNode>>;

/// Vadi čvor iz mesta u kom stoji i zatvara rupu.
fn unlink(slot: &mut List) -> List {
    let rest = slot.as_mut()?.next.take();
    std::mem::replace(slot, rest)
}

let mut head = list_from(&[1, 7, 2]);
let node = unlink(&mut head.as_mut().unwrap().next);
assert_eq!(node.unwrap().val, 7);
assert_eq!(list_to_vec(&head), [1, 2]);
```

```niz
pre | 1 -> [7]:slot -> 2
posle | 1 -> {2}:slot
vraćeno | [7]
```

Tako veliki čvorovi izlaze iz liste u zadatku [Partition List](problem:0086#izvuci).

## Prelaz stanja

Druga česta prilika je kad se iz starog stanja pravi novo, a nalazi se iza reference:

```rust
use std::mem;

/// Vraća prethodnu vrednost brojača i postavlja sledeću.
fn advance(counter: &mut u32) -> u32 {
    let next = *counter + 1;
    mem::replace(counter, next)
}

let mut id = 10;
assert_eq!((advance(&mut id), advance(&mut id)), (10, 11));
assert_eq!(id, 12);
```

## Porodica

| Funkcija | Na mestu ostaje | Vraća |
|---|---|---|
| `mem::replace(mesto, nova)` | `nova` | staru |
| [mem::take](pojam:mem-take)`(mesto)` | podrazumevana vrednost | staru |
| [mem::swap](pojam:mem-swap)`(a, b)` | vrednosti zamene mesta | ništa |
| [Option::take](pojam:take) | `None` | stari `Option` |
| `Option::replace(nova)` | `Some(nova)` | stari `Option` |

`mem::take(mesto)` je isto što i `mem::replace(mesto, Default::default())`. Kad ostaje prazna vrednost, kraći oblik je jasniji.

## Na šta paziti

- **Povratna vrednost se ne sme zanemariti.** Ako stara vrednost ne treba, dovoljna je obična dodela, i kompajler na to upozori.
- **Nova vrednost mora da postoji unapred.** Ako se pravi od stare, prvo se iz stare izvuče ono što treba, kao `rest` u primeru sa listom.
- **Za male brojeve je često suvišno.** Vrednost koja se kopira može i da se pročita, pa da se upiše nova.
