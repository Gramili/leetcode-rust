---
title: chain
summary: Nadoveže jedan prolaz na drugi, bez pravljenja novog niza. Zgodan i da se na kraj doda jedan zamišljen element.
related: zip, enumerate, rev, extend, flat-map, isecak, monotoni-stek, join-i-concat
docs: Iterator::chain | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.chain
docs: std::iter::once | https://doc.rust-lang.org/std/iter/fn.once.html
---
## Šta radi

`a.chain(b)` daje prvo sve elemente iz `a`, pa sve iz `b`. Ništa se ne kopira i ne zauzima se memorija: prolaz samo pamti u kom je delu.

```rust
let first = [1, 2, 3];
let second = [10, 20];

let all: Vec<i32> = first.iter().chain(&second).copied().collect();
assert_eq!(all, [1, 2, 3, 10, 20]);

// I zbir dva niza odjednom, bez novog niza.
assert_eq!(first.iter().chain(&second).sum::<i32>(), 36);
```

```niz
first          | 1 2 3
second         | 10 20
chain          | 1 2 3 [10] [20]
```

Drugi deo ne mora da bude prolaz. Dovoljno je sve po čemu petlja `for` može da ide: niz, `Vec`, raspon, pa i `Option`, koji daje jedan element ili nijedan.

```rust
let last = Some(9);
let v: Vec<i32> = (1..4).chain(last).collect();
assert_eq!(v, [1, 2, 3, 9]);

let v: Vec<i32> = (1..4).chain(None).collect();
assert_eq!(v, [1, 2, 3]);
```

## Čuvar na kraju

Mnoge petlje nešto završe tek kad naiđe element druge vrste: kraj grupe, niži stub, razmak posle reči. Poslednja grupa tada ostane nezavršena, jer iza nje nema ničega. Uobičajeno je da se posle petlje ponovi isti kod. Lepše je da se na kraj doda **čuvar**, zamišljen element koji sigurno završi sve:

```rust
/// Dužina najdužeg niza jedinica.
fn longest_run(bits: &[u8]) -> usize {
    let (mut best, mut run) = (0, 0);
    // Nula na kraju završi i poslednji niz.
    for &bit in bits.iter().chain(&[0]) {
        if bit == 1 {
            run += 1;
        } else {
            best = best.max(run);
            run = 0;
        }
    }
    best
}

assert_eq!(longest_run(&[1, 0, 1, 1, 1]), 3);
assert_eq!(longest_run(&[]), 0);
```

U zadatku [Largest Rectangle in Histogram](problem:0084#stek) se tako na kraj dodaje stub visine 0. Niži je od svakog pravog, pa sa [steka](pojam:monotoni-stek) skine sve što je ostalo. Ulazni niz se pri tome ne menja.

## Oba dela moraju da daju isti tip

Ovo je najčešća greška. `iter()` daje reference, a raspon ili niz po vrednosti daju brojeve:

```rust,compile_fail
let heights = vec![2, 1, 5];
// iter() daje &i32, a [0] daje i32.
for h in heights.iter().chain([0]) {
    println!("{h}");
}
```

Popravka je da se obe strane dovedu na isto:

```rust
let heights = vec![2, 1, 5];

// Kopije na obe strane.
let a: Vec<i32> = heights.iter().copied().chain([0]).collect();
// Ili reference na obe strane.
let b: Vec<&i32> = heights.iter().chain(&[0]).collect();
assert_eq!(a, [2, 1, 5, 0]);
assert_eq!(b, [&2, &1, &5, &0]);

// Ili vrednosti, ako niz više ne treba.
let c: Vec<i32> = heights.into_iter().chain([0]).collect();
assert_eq!(c, a);
```

## Redosled u lancu je bitan

`enumerate` posle `chain` broji kroz oba dela, a pre njega samo kroz prvi, i tada tipovi više nisu isti. Zato se prvo nadovezuje, pa broji:

```rust
let h = [4, 7];
let pairs: Vec<(usize, i32)> = h.into_iter().chain([0]).enumerate().collect();
assert_eq!(pairs, [(0, 4), (1, 7), (2, 0)]);
```

`rev` radi i na nadovezanom prolazu, ako rade oba dela: prvo ide drugi deo od kraja, pa prvi.

```rust
let v: Vec<i32> = (1..3).chain(8..10).rev().collect();
assert_eq!(v, [9, 8, 2, 1]);
```

## Koliko košta

Pri svakom koraku se proverava da li prvi deo još traje. To je obično neprimetno. U vrlo tesnoj petlji nad brojevima dve odvojene petlje umeju da budu brže, jer ih prevodilac lakše ubrza. Metode koje same idu do kraja, kao `sum` i `for_each`, prođu prvo ceo jedan, pa ceo drugi deo, i tu te cene nema.

## Srodni alati

- **`extend`** kad drugi deo zaista treba dodati u postojeći `Vec`.
- **`[a, b].concat()`** kad treba nov niz. O tome je stranica [join i concat](pojam:join-i-concat).
- **`flatten` i [flat_map](pojam:flat-map)** kad delova ima više od dva, ili im se broj ne zna unapred.
- **[zip](pojam:zip)** kad dva prolaza treba da idu uporedo, a ne jedan za drugim.
