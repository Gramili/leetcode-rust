---
title: into_iter
summary: Pretvara zbirku u iterator koji predaje same elemente u vlasništvo, a ne reference na njih.
related: vec, into-values, flat-map, impl-iterator, clone, drop, zip, enumerate
docs: IntoIterator::into_iter | https://doc.rust-lang.org/std/iter/trait.IntoIterator.html#tymethod.into_iter
docs: std::vec::IntoIter | https://doc.rust-lang.org/std/vec/struct.IntoIter.html
docs: Tri oblika iteracije | https://doc.rust-lang.org/std/iter/index.html#the-three-forms-of-iteration
---
## Šta radi

Kroz isti niz može da se prođe na tri načina. Razlika je u tome šta dobija onaj ko prolazi, i šta posle ostane:

| Poziv | Daje | Niz posle toga |
|---|---|---|
| `iter()` | `&T` | ostaje isti |
| `iter_mut()` | `&mut T` | ostaje, možda izmenjen |
| `into_iter()` | `T` | ne postoji |

Reč *into* svuda u Rustu znači isto: vrednost se preda i od nje nastane nešto drugo.

```rust
let words = vec![String::from("kos"), String::from("lav")];
let longer: Vec<String> = words
    .into_iter()
    .map(|mut word| {
        word.push('!'); // word je naš, sme da se menja
        word
    })
    .collect();
assert_eq!(longer, ["kos!", "lav!"]);
```

Nijedno slovo ovde nije kopirano u nov tekst zbog samog prolaza. Kroz `iter()` bi za isti rezultat bio potreban [clone](pojam:clone).

## Zbirka je potrošena

Posle poziva stari niz više ne može da se koristi, i to proverava prevodilac:

```rust,compile_fail
let numbers = vec![1, 2, 3];
let sum: i32 = numbers.into_iter().sum();
println!("{}", numbers.len()); // greška: numbers je predat
```

## Petlja for ga zove sama

`for x in values` je skraćeno za `for x in values.into_iter()`. Zato običan prolaz troši niz, a `&` ispred ga čuva:

```rust
let values = vec![4, 5];
for x in &values {
    assert!(*x > 3); // x je &i32
}
assert_eq!(values.len(), 2); // niz je još tu

let mut sum = 0;
for x in values {
    sum += x; // x je i32, a niza posle petlje nema
}
assert_eq!(sum, 9);
```

Trait iza toga se zove `IntoIterator`. Tip `&Vec<T>` ga takođe ima, samo što kod njega `into_iter` daje reference. Isti poziv zato daje različite stvari, zavisno od toga na čemu je pozvan:

```rust
let values = vec![1, 2];
let borrowed: Vec<&i32> = (&values).into_iter().collect();
assert_eq!(borrowed, [&1, &2]);
let owned: Vec<i32> = values.into_iter().collect();
assert_eq!(owned, [1, 2]);
```

## Iterator koji živi sam

Iterator dobijen sa `iter()` je pozajmica: ne sme da nadživi niz. Onaj iz `into_iter()` nosi podatke sa sobom, pa sme da se vrati iz funkcije ili da stoji kao polje strukture, bez [životnog veka](pojam:zivotni-vek) u tipu:

```rust
use std::vec::IntoIter;

struct Queue {
    waiting: IntoIter<String>,
}

fn open(names: Vec<String>) -> Queue {
    Queue { waiting: names.into_iter() }
}

let mut queue = open(vec!["Ana".into(), "Vuk".into()]);
assert_eq!(queue.waiting.next().as_deref(), Some("Ana"));
assert_eq!(queue.waiting.len(), 1); // zna koliko je ostalo
```

Na tome počiva jedno rešenje zadatka [Flatten 2D Vector](problem:0251#flatten): struktura preuzme redove i čuva iterator kroz njih, a ne same redove.

## Šta je unutra

Kod niza se ništa ne prepisuje. `IntoIter` preuzme isti komad memorije i pamti dva pokazivača: na sledeći element i na kraj. `next` pročita element i pomeri prvi pokazivač.

```niz
pre next     | [3] 8 5 1
posle next   | ~3 [8] 5 1
posle dva    | ~3 ~8 [5] 1
```

Memorija se oslobodi tek kad nestane ceo iterator. Ako on nestane pre kraja, elementi koji nisu uzeti se tada uredno unište; o tome brine [Drop](pojam:drop).

```rust
use std::rc::Rc;

let shared = Rc::new(7);
let mut copies = vec![shared.clone(), shared.clone(), shared.clone()].into_iter();
let first = copies.next();
assert_eq!(Rc::strong_count(&shared), 4);
drop(copies); // dve koje niko nije uzeo nestaju ovde
assert_eq!(Rc::strong_count(&shared), 2);
drop(first);
```

## Dužina i ostatak

Iterator kroz niz zna tačno koliko mu je ostalo, pa ima `len()`. Sve preostalo se vidi kao isečak, bez trošenja:

```rust
let mut rest = vec![10, 20, 30].into_iter();
rest.next();
assert_eq!(rest.len(), 2);
assert_eq!(rest.as_slice(), [20, 30]);
assert_eq!(rest.next_back(), Some(30)); // može i sa kraja
```

Ovo važi za niz. Čim se doda `filter` ili [flatten](pojam:flat-map), dužina više nije poznata unapred, pa `len()` nestane.

## Kada ga ne koristiti

- **Zbirka treba i posle.** Tada `iter()`, a za pojedine vrednosti `copied()` ili `cloned()`.
- **Elementi su mali brojevi i samo se čitaju.** Razlike u brzini gotovo da nema, pa je `iter()` bezbedniji izbor: ne oduzima pozivaocu niz.
- **Iz niza se vadi samo deo, a ostatak ostaje.** Za to služi `drain(opseg)`, koji izvađene elemente preda, a niz ostavi.

## Zamke

- **Niz fiksne dužine u starijem izdanju.** U izdanju 2018 je `[1, 2, 3].into_iter()` davao reference. Od izdanja 2021 daje vrednosti.
- **Redosled kod mape.** `HashMap::into_iter` predaje parove, ali bilo kojim redom. Kad trebaju samo vrednosti, postoji [into_values](pojam:into-values).
- **Metoda na referenci.** Kad funkcija dobije `&Vec<T>`, `into_iter()` na njoj prođe prevođenje, ali daje `&T`. Clippy tada predlaže da se napiše `iter()`, jer se iz toga odmah vidi šta izlazi.
