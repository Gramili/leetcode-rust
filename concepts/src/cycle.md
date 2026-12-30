---
title: cycle
serbian: Ponavljanje iteratora ukrug
summary: Kad iterator dođe do kraja, kreće od početka, i tako bez prestanka. Služi za obrasce, boje i dežurstva koja se ponavljaju.
related: zip, take, step-by, repeat, enumerate, take-while, kruzni-raspored
docs: Iterator::cycle | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.cycle
---
## Šta radi

`cycle` pravi iterator koji posle poslednjeg elementa opet daje prvi. Sam nikad ne staje, pa granicu mora da postavi neko drugi, ovde [take](pojam:take):

```rust
let colors = ["crvena", "bela"];
let stripes: Vec<&str> = colors.iter().copied().cycle().take(5).collect();

assert_eq!(stripes, ["crvena", "bela", "crvena", "bela", "crvena"]);
```

```niz
izvor | [A] [B] [C]
cycle | [A] [B] [C] (A) (B) (C) {A} {B} {C}
```

## Najčešći oblik: zip sa nečim konačnim

Obrazac se ponavlja uz podatke, a broj podataka određuje kraj. [zip](pojam:zip) staje čim se jedna strana potroši, a to ne može da bude ona sa `cycle`:

```rust
let people = ["Ana", "Bojan", "Vesna", "Goran"];
let shifts = ["jutro", "veče", "noć"];

let plan: Vec<(&str, &str)> = people
    .iter()
    .copied()
    .zip(shifts.iter().copied().cycle())
    .collect();

assert_eq!(plan[2], ("Vesna", "noć"));
assert_eq!(plan[3], ("Goran", "jutro")); // opet prva smena
```

Isto tako u zadatku [Fizz Buzz](problem:0412#obrazac) brojevi od 1 do n idu uz tabelu od 15 mesta: raspored reči se ponavlja na svakih 15 brojeva.

## Isto to sa ostatkom

`cycle` zamenjuje čitanje sa mesta `i % n`. Rezultat je isti, a indeksa nema:

```rust
let pattern = [1, 0, 0];
let by_index: Vec<i32> = (0..7).map(|i| pattern[i % 3]).collect();
let by_cycle: Vec<i32> = pattern.iter().copied().cycle().take(7).collect();

assert_eq!(by_index, by_cycle);
```

Kad treba element na određenom mestu, na primer milioniti, ostatak ga daje odmah. `cycle` mora da prođe sve pre njega. Zato je `cycle` za obilazak redom, a ostatak za skok.

## Kako zna odakle da krene

Pre početka napravi kopiju iteratora i čuva je. Kad se radni primerak potroši, uzme novu kopiju. Zato iterator mora da bude `Clone`. Iterator nad isečkom i raspon brojeva to jesu, i kopija je samo par brojeva, a ne kopija podataka.

Posledica: ako iterator nešto računa, na primer kroz `map`, račun se u svakom krugu ponavlja. Skup račun prvo skupi u `Vec`, pa ponavljaj njega.

```rust
use std::cell::Cell;

let calls = Cell::new(0);
let double = |x: i32| {
    calls.set(calls.get() + 1);
    x * 2
};

let values: Vec<i32> = [1, 2].into_iter().map(double).cycle().take(6).collect();
assert_eq!(values, [2, 4, 2, 4, 2, 4]);
assert_eq!(calls.get(), 6); // a različitih vrednosti ima samo dve
```

## Zamke

- **Bez granice nema kraja.** `collect`, `count`, `sum` ili `last` nad golim `cycle` nikad ne završe, a `collect` usput troši memoriju. Uvek mora da postoji `take`, `zip`, `take_while` ili `break`.
- **Prazan izvor ostaje prazan.** Ponavljanje ničega ne daje ništa, i `next` odmah vraća `None`. Sa `zip` tada tiho ispadne prazan rezultat, bez ijedne greške:

```rust
let nothing: [i32; 0] = [];
assert_eq!(nothing.iter().cycle().next(), None);
assert_eq!([1, 2, 3].iter().zip(nothing.iter().cycle()).count(), 0);
```

- **Unazad ne može.** Iterator bez kraja nema poslednji element, pa `rev` posle `cycle` ne postoji. Može pre njega: `items.iter().rev().cycle()`.
- **Pomeren početak** se dobija sa `skip`: `cycle().skip(2)` kreće od trećeg elementa.

## Kada ga ne koristiti

- Za isti element k puta postoji [repeat](pojam:repeat) za tekst i nizove, i `std::iter::repeat_n` za bilo koju vrednost.
- Kad se lista usput menja (neko odustane od dežurstva), treba red iz kog se uzima spreda i vraća pozadi. Vidi [Round robin](pojam:kruzni-raspored).
