---
title: take
summary: Uzmi vrednost iz promenljive, a na njenom mestu ostavi None.
related: option-box, povezana-lista, if-let, while-let, mem-swap, take-while, mem-take, take-if, mem-replace
docs: Option::take | https://doc.rust-lang.org/std/option/enum.Option.html#method.take
docs: std::mem::take | https://doc.rust-lang.org/std/mem/fn.take.html
---
## Problem

U Rustu svaka vrednost ima jednog vlasnika. Iz promenljive do koje se stiglo preko reference zato ne može prosto da se iznese sadržaj, jer bi ostala rupa. Ovo se ne prevodi:

```rust,compile_fail
struct Node { next: Option<Box<Node>> }

fn detach(node: &mut Node) -> Option<Box<Node>> {
    node.next // greška: ne može se izneti iz pozajmljenog
}
```

`take()` rešava problem tako što rupu odmah popuni: vrati ono što je bilo unutra, a ostavi `None`.

```niz
pre | slot: [čvor]
posle | slot: ~None uzeto: {čvor}
```

```rust
struct Node { next: Option<Box<Node>> }

fn detach(node: &mut Node) -> Option<Box<Node>> {
    node.next.take()
}

let mut node = Node { next: Some(Box::new(Node { next: None })) };
assert!(detach(&mut node).is_some());
assert!(node.next.is_none()); // mesto je sada prazno
```

## Tipičan korak kroz listu

U zadacima sa listama se stalno ponavlja isti par redova: uzmi prvi čvor, pa listu nastavi od sledećeg.

```rust
use leetcode_types::list_from;

let mut list = list_from(&[2, 4, 9]);
let mut sum = 0;

if let Some(node) = list.take() {
    sum += node.val;
    list = node.next; // ostatak postaje nova lista
}

assert_eq!(sum, 2);
assert_eq!(list.as_ref().unwrap().val, 4);
```

Između ta dva reda je `list` kratko prazna, ali nikad neispravna. Zato [Add Two Numbers](problem:0002#nova_lista) može u istom krugu da proveri obe liste, bez posebnog slučaja za onu koja se potroši.

## Zašto ne clone

Početnik često dođe do rešenja sa `clone()`, jer ono odmah ućutka kompajler. Kod liste bi to iskopiralo **ceo ostatak**, u svakom koraku, pa bi prolazak umesto O(n) bio O(n²). `take()` ne kopira ništa, samo premešta adresu.

## take i replace

`take()` je poseban slučaj opštije operacije „uzmi staro, ostavi novo“:

```rust
let mut slot = Some(5);

let old = slot.replace(8); // ostavi drugu vrednost
assert_eq!((old, slot), (Some(5), Some(8)));

// Isto postoji i za druge tipove, u modulu std::mem.
let mut numbers = vec![3, 8];
let taken = std::mem::take(&mut numbers); // ostavlja prazan Vec
assert_eq!(taken, [3, 8]);
assert!(numbers.is_empty());
```

`std::mem::take` radi za svaki tip koji ima podrazumevanu vrednost: prazan `Vec`, prazan `String`, nulu.

## Uslovno uzimanje

[take_if](pojam:take-if) uzima samo ako sadržaj zadovoljava uslov:

```rust
let mut slot = Some(5);
assert_eq!(slot.take_if(|n| *n > 10), None);
assert_eq!(slot, Some(5)); // ostalo je na mestu
```

## Na šta paziti

- Uzeto ne vraća samo sebe. Ako posle `take()` zaboraviš da upišeš ostatak, lista je na tom mestu prekinuta.
- Iteratori takođe imaju metodu `take(n)`, koja znači nešto sasvim drugo: prvih n elemenata.
