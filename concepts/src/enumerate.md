---
title: enumerate
summary: Uz svaki element iz prolaska daje i njegov redni broj.
related: niz, vec, hashmap, zip, chain
docs: Iterator::enumerate | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.enumerate
docs: Iteratori (knjiga) | https://doc.rust-lang.org/book/ch13-02-iterators.html
---
## Šta radi

Petlja `for x in &numbers` daje vrednosti, ali ne i njihove položaje. `enumerate()` svakom elementu doda redni broj, pa petlja dobija parove (indeks, element).

```niz
elementi | 3 8 11
posle enumerate | (0,3) (1,8) (2,11)
```

```rust
let numbers = [3, 8, 11];
for (i, x) in numbers.iter().enumerate() {
    println!("na indeksu {i} je {x}");
}

let pairs: Vec<(usize, i32)> = numbers.into_iter().enumerate().collect();
assert_eq!(pairs, [(0, 3), (1, 8), (2, 11)]);
```

## Zašto ne običan brojač

Isto se može postići i sa `for i in 0..numbers.len()`, pa `numbers[i]`. Oblik sa `enumerate` ima dve prednosti:

- nema indeksiranja, pa ni mogućnosti da se ode van niza;
- radi i tamo gde indeksa nema, na primer nad redovima teksta ili rezultatom funkcije `filter`.

Indeksna petlja ostaje zgodnija kad se istovremeno gleda više mesta, kao `numbers[i]` i `numbers[j]` u [gruboj sili](problem:0001#gruba_sila).

## Znak & u uzorku

`iter()` daje reference, pa je `x` tipa `&i32`. Kad je potrebna sama vrednost, može odmah da se izvuče u uzorku:

```rust
let numbers = [3, 8, 11];
let target = 22;

for (i, &x) in numbers.iter().enumerate() {
    let need = target - x; // x je i32, a ne &i32
    assert_eq!(need + numbers[i], target);
}
```

Zapis `&x` znači: „ovde stoji referenca, a meni daj ono na šta pokazuje“. Radi za tipove koji se jeftino kopiraju, kao što su brojevi.

## Redosled je bitan

`enumerate` broji ono što do njega stigne. Zato nije svejedno gde stoji u odnosu na druge korake:

```rust
let numbers = [3, 8, 11, 2];

// Prvo broji, pa odbacuje: indeksi su iz originalnog niza.
let original: Vec<usize> = numbers.iter().enumerate()
    .filter(|&(_, &x)| x > 5)
    .map(|(i, _)| i)
    .collect();
assert_eq!(original, [1, 2]);

// Prvo odbacuje, pa broji: redni brojevi preostalih.
let renumbered: Vec<usize> = numbers.iter()
    .filter(|&&x| x > 5)
    .enumerate()
    .map(|(i, _)| i)
    .collect();
assert_eq!(renumbered, [0, 1]);
```

Kad zadatak traži položaje u ulazu, `enumerate` ide **odmah posle** `iter()`.

## Korisne kombinacije

```rust
let numbers = [3, 8, 11, 2];

// Položaj najvećeg elementa.
let (at, _) = numbers.iter().enumerate().max_by_key(|&(_, x)| x).unwrap();
assert_eq!(at, 2);

// Samo položaj prvog koji zadovoljava uslov: tu je position kraći.
assert_eq!(numbers.iter().position(|&x| x > 5), Some(1));
```

U zadatku [Two Sum](problem:0001#hash_jedan_prolaz) je `enumerate` potreban jer se u mapu upisuju i broj i njegov indeks.
