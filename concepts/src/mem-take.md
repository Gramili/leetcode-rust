---
title: mem::take
summary: Uzima vrednost iz reference u vlasništvo, a na njenom mestu ostavlja praznu.
related: take, mem-swap, vec, string, clone, split-at-mut, oznake-u-prvom-redu-i-koloni, mem-replace
docs: std::mem::take | https://doc.rust-lang.org/std/mem/fn.take.html
docs: std::mem::replace | https://doc.rust-lang.org/std/mem/fn.replace.html
docs: Default | https://doc.rust-lang.org/std/default/trait.Default.html
---
## Problem

Kroz referencu vrednost može da se čita i menja, ali ne i da se **odnese**. Na njenom mestu bi ostala rupa, a vlasnik bi i dalje mislio da tu nešto ima. Zato se ovo ne prevodi:

```rust,compile_fail
let mut rows = vec![vec![1, 2], vec![3, 4]];
let first = rows[0]; // greška: vrednost se ne može izneti iz niza
rows[0] = first;
```

## Rešenje

`mem::take` rupu odmah popuni. Vrati ono što je bilo unutra, a ostavi podrazumevanu vrednost tipa: prazan `Vec`, prazan `String`, nulu, `None`.

```rust
use std::mem;

let mut rows = vec![vec![1, 2], vec![3, 4]];
let first = mem::take(&mut rows[0]);

assert_eq!(first, [1, 2]);
assert_eq!(rows, [vec![], vec![3, 4]]);
```

```niz
pre   | [1,2] 3,4
posle | _ 3,4 -> {1,2}:first
```

## Cena

Sadržaj se **ne kopira**. `Vec` je mali zapis od tri broja: adresa, dužina i kapacitet. Samo on se premesti. Novi prazan `Vec` ne zauzima memoriju na heap-u dok se u njega nešto ne doda. Zato `take` nad nizom od milion elemenata traje isto koliko i nad praznim.

```rust
let mut big = vec![7_u8; 1_000_000];
let address = big.as_ptr();
let moved = std::mem::take(&mut big);

assert_eq!(moved.as_ptr(), address); // isti blok memorije
assert_eq!(big.capacity(), 0); // na starom mestu nije zauzeto ništa
```

Uobičajena zamena za ovo je `clone`, kojim se kompajler takođe umiri. On međutim kopira ceo sadržaj.

## Čitanje jednog dok se menja drugo

Rust ne dozvoljava da se jedan red tabele menja dok se kroz celu tabelu prolazi. Ako se red iznese, on više nije deo tabele, pa sukoba nema:

```rust
use std::mem;

// Na svaki red dodaj srednji.
let mut grid = vec![vec![1, 2], vec![10, 20], vec![5, 5]];
let middle = mem::take(&mut grid[1]);
for row in grid.iter_mut() {
    for (value, add) in row.iter_mut().zip(&middle) {
        *value += add;
    }
}
grid[1] = middle; // vrati ga na mesto
assert_eq!(grid, [[11, 22], [10, 20], [15, 25]]);
```

Za vreme petlje je na mestu srednjeg reda prazan `Vec`, pa unutrašnja petlja nad njim ne radi ništa. Tako radi izabrano rešenje zadatka [Set Matrix Zeroes](problem:0073#red_koji_nestaje), gde izneti red služi kao beležnica.

Kad su potrebna dva dela istog niza istovremeno, bez iznošenja, služi i [split_at_mut](pojam:split-at-mut).

## Pražnjenje uz nastavak rada

Čest obrazac je da se nešto skuplja, pa preda dalje, i da skupljanje krene ispočetka:

```rust
let mut words = Vec::new();
let mut current = String::new();
for c in "rust i vec".chars() {
    if c == ' ' {
        // current se preda, a na njegovom mestu ostane prazan String.
        words.push(std::mem::take(&mut current));
    } else {
        current.push(c);
    }
}
words.push(current);
assert_eq!(words, ["rust", "i", "vec"]);
```

## Srodne funkcije

| Funkcija | Šta ostavi na mestu |
|---|---|
| `mem::take(&mut x)` | podrazumevanu vrednost |
| `mem::replace(&mut x, v)` | vrednost `v` koju zadaš |
| [mem::swap](pojam:mem-swap)`(&mut x, &mut y)` | ono što je bilo u drugoj |
| [Option::take](pojam:take) | `None`; isto što i `mem::take` nad `Option` |

`mem::replace` je potreban kad tip nema podrazumevanu vrednost, ili kad prazna nije ono što treba da ostane:

```rust
let mut state = 5;
let old = std::mem::replace(&mut state, 9);
assert_eq!((old, state), (5, 9));
```

## Na šta paziti

- **Zaboravljeno vraćanje.** Program se uredno prevede, a na mestu ostane prazan niz. Kompajler tu ne pomaže.
- **Izlazak pre vraćanja.** `return` ili `?` između iznošenja i vraćanja ostavi podatke oštećene. Zato neka to dvoje bude što bliže.
- **Kapacitet se ne zadržava.** Novi `Vec` kreće od nule. Ako se isti prostor puni iznova u petlji, bolje je `clear()`, koji sadržaj odbaci, a memoriju zadrži.
- **Tip mora da ima `Default`.** Za sopstvene tipove se dodaje sa `#[derive(Default)]`.
