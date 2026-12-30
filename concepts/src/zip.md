---
title: zip
summary: Spaja dva iteratora u parove i staje čim se kraći potroši.
related: take-while, enumerate, dva-pokazivaca, chain, cycle
docs: Iterator::zip | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.zip
docs: std::iter::zip | https://doc.rust-lang.org/std/iter/fn.zip.html
---
## Šta radi

`a.zip(b)` daje parove: prvi element iz `a` sa prvim iz `b`, drugi sa drugim, i tako dalje. Ime dolazi od rajsferšlusa, koji spaja zupce sa dve strane.

```niz
a | 1:1. 2:2. 3:3.
b | x:1. y:2. z:3.
```

```rust
let a = [1, 2, 3];
let b = ['x', 'y', 'z'];
let pairs: Vec<(i32, char)> = a.into_iter().zip(b).collect();

assert_eq!(pairs, [(1, 'x'), (2, 'y'), (3, 'z')]);
```

Ništa se ne kopira unapred. Par nastaje tek kad ga neko zatraži.

## Staje kod kraćeg

Ako dužine nisu iste, višak se prećutno preskače:

```rust
let count = "kosa".chars().zip("kosilica".chars()).count();
assert_eq!(count, 4);
```

Često je baš to potrebno. Kad se traži zajednički početak dve reči, kraća reč sama zaustavlja poređenje, bez ijedne provere dužine:

```rust
fn common_prefix_len(a: &str, b: &str) -> usize {
    a.bytes()
        .zip(b.bytes())
        .take_while(|(x, y)| x == y)
        .count()
}

assert_eq!(common_prefix_len("kosa", "kosilica"), 3);
assert_eq!(common_prefix_len("kos", "kosa"), 3);
assert_eq!(common_prefix_len("", "kosa"), 0);
```

Tako rade dva rešenja zadatka [Longest Common Prefix](problem:0014#rec_po_rec).

Isto ponašanje može da sakrije grešku. Ako dužine **moraju** da budu iste, to treba proveriti posebno, na primer sa `assert_eq!(a.len(), b.len())`.

## Umesto indeksa

Petlja `for i in 0..a.len()` koja čita `a[i]` i `b[i]` proverava granice dvaput po koraku, i prekida program ako je `b` kraći. `zip` nema ni jedno ni drugo:

```rust
let prices = [10, 20, 5];
let counts = [3, 1, 4];
let total: i32 = prices.iter().zip(&counts).map(|(p, c)| p * c).sum();

assert_eq!(total, 70);
```

`zip` prima sve kroz šta može da se prođe petljom `for`, pa je dovoljno napisati `&counts`.

## Element i njegov sused

Niz može da se spoji i sam sa sobom, pomeren za jedan:

```rust
let n = [3, 5, 9, 4];
let growth: Vec<i32> = n.iter().zip(&n[1..]).map(|(a, b)| b - a).collect();

assert_eq!(growth, [2, 4, -5]);
```

Za nizove isto daje i `windows(2)`. Oblik sa `zip` radi i kad pomeraj nije jedan.

## Upis u jedan niz na osnovu drugog

Jedna strana sme da bude promenljiva:

```rust
let mut sum = [1, 2, 3];
let add = [10, 20, 30];
for (s, a) in sum.iter_mut().zip(&add) {
    *s += a;
}
assert_eq!(sum, [11, 22, 33]);
```

## unzip

Obrnuti posao, od parova do dve zbirke, radi `unzip`:

```rust
let pairs = [(1, 'a'), (2, 'b')];
let (numbers, letters): (Vec<i32>, Vec<char>) = pairs.into_iter().unzip();

assert_eq!(numbers, [1, 2]);
assert_eq!(letters, ['a', 'b']);
```

## Na šta paziti

- **Kraća strana odlučuje.** Kod sabiranja brojeva različite dužine se zato višak cifara izgubi, i `zip` nije dovoljan.
- **Tri iteratora** se spajaju sa dva poziva, a element je tada ugnežđen par: `((a, b), c)`.
- **Redni brojevi.** `(0..).zip(list)` radi, ali je za to čitljiviji [enumerate](pojam:enumerate).
