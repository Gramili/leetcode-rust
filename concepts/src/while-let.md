---
title: while let
summary: Petlja koja radi dok vrednost ima očekivani oblik.
related: if-let, take, povezana-lista, vec, strip-prefix, vecdeque, peekable
docs: while let (knjiga) | https://doc.rust-lang.org/book/ch19-01-all-the-places-for-patterns.html
docs: while let (referenca jezika) | https://doc.rust-lang.org/reference/expressions/loop-expr.html#while-let-patterns
---
## Šta radi

`while let` je [if let](pojam:if-let) koji se ponavlja. U svakom krugu se vrednost ponovo izračuna. Ako odgovara obliku, sadržaj se izvuče i blok se izvrši. Čim ne odgovara, petlja staje.

```rust
let mut stack = vec![3, 8, 11];
let mut taken = Vec::new();

while let Some(top) = stack.pop() {
    taken.push(top);
}

assert_eq!(taken, [11, 8, 3]);
assert!(stack.is_empty());
```

`pop()` vraća `None` kad je niz prazan, pa je kraj petlje ujedno i provera.

## Prolazak kroz listu

Kod povezane liste petlja radi dok ima sledećeg čvora. Zavisno od toga da li se lista samo čita ili troši, postoje dva oblika.

**Čitanje**, preko reference:

```rust
use leetcode_types::list_from;

let list = list_from(&[2, 4, 9]);
let mut length = 0;
let mut current = &list;
while let Some(node) = current {
    length += 1;
    current = &node.next;
}

assert_eq!(length, 3);
assert!(list.is_some()); // lista je ostala cela
```

**Trošenje**, gde se čvorovi preuzimaju jedan po jedan:

```rust
use leetcode_types::list_from;

let mut list = list_from(&[2, 4, 9]);
let mut digits = Vec::new();
while let Some(node) = list {
    digits.push(node.val);
    list = node.next;
}

assert_eq!(digits, [2, 4, 9]);
```

U drugom obliku se čini da `list` više ne sme da se koristi, jer je njen sadržaj preuzet. Kompajler ipak vidi da se u svakom krugu odmah upisuje nova vrednost, pa je sve ispravno. Ovako radi [čitanje cifara u niz](problem:0002#nizovi).

## Zašto ne while sa is_some

```rust
let mut stack = vec![3, 8];
let mut sum = 0;

// Radi, ali traži unwrap.
while !stack.is_empty() {
    sum += stack.pop().unwrap();
}

assert_eq!(sum, 11);
```

`unwrap` je obećanje kompajleru da vrednost postoji. Ovde je tačno, ali kad neko kasnije izmeni uslov petlje, program može da počne da puca. U `while let` su provera i uzimanje jedan korak, pa ne mogu da se raziđu.

## Red čekanja

Isti oblik je osnova obilaska u širinu (BFS), gde se obrada nastavlja dok ima nečega u redu:

```rust
use std::collections::VecDeque;

// Koliko koraka od 1 do cilja, ako je korak n + 1 ili n * 2?
fn steps(target: u32) -> u32 {
    let mut queue = VecDeque::from([(1, 0)]);
    while let Some((n, distance)) = queue.pop_front() {
        if n == target {
            return distance;
        }
        for next in [n + 1, n * 2] {
            if next <= target {
                queue.push_back((next, distance + 1));
            }
        }
    }
    unreachable!("svaki broj od 1 naviše je dostižan")
}

assert_eq!(steps(10), 4); // 1, 2, 4, 5, 10
```

## Na šta paziti

- Izraz desno se računa u **svakom** krugu. `while let Some(x) = numbers.iter().next()` je zato beskonačna petlja: svaki put se pravi nov iterator od početka.
- Za običan prolaz kroz zbirku je `for` kraći i jasniji. `while let` je za slučaj kad se izvor usput menja.
