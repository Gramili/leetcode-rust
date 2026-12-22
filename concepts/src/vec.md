---
title: Vec
summary: Niz koji može da raste. Podrazumevani izbor kad god treba čuvati više vrednosti.
docs: Vec | https://doc.rust-lang.org/std/vec/struct.Vec.html
related: niz, with-capacity, enumerate, stek, push-i-pop, binaryheap, dedup, retain, swap-remove, vec-insert, vecdeque, vec-remove, last-mut, splice
---
## Šta je Vec

`Vec<T>` je osnovna zbirka u Rustu: niz elemenata istog tipa koji može da raste i da se smanjuje. Sastoji se od tri broja: pokazivača na memoriju, **dužine** i **kapaciteta**. Dužina je broj elemenata, a kapacitet broj mesta koja su već zauzeta.

```niz
dužina 3, kapacitet 4 | 3 8 11 _
```

```rust
let mut numbers = vec![3, 8, 11];
numbers.push(2);
assert_eq!(numbers.len(), 4);
assert_eq!(numbers.pop(), Some(2)); // Option, jer niz može da bude prazan
assert_eq!(numbers[1], 8);
```

## Kako raste

Dok ima slobodnih mesta, `push` samo upiše element. Kad ih ponestane, zauzme se veći blok memorije i svi elementi se premeste u njega. Novi blok je obično dvostruko veći, pa se premeštanje dešava sve ređe. Zato je dodavanje na kraj O(1) **u proseku**, iako pojedini `push` ume da bude skup.

Kad je broj elemenata poznat unapred, premeštanja mogu potpuno da se izbegnu: [with_capacity](pojam:with-capacity).

## Prolazak

```rust
let mut numbers = vec![3, 8, 11];

// Čitanje: elementi su reference, a niz ostaje.
let sum: i32 = numbers.iter().sum();
assert_eq!(sum, 22);

// Izmena u mestu.
for n in &mut numbers {
    *n += 1;
}
assert_eq!(numbers, [4, 9, 12]);

// Preuzimanje: niz se troši, a elementi se dobijaju u vlasništvo.
let words: Vec<String> = numbers.into_iter().map(|n| n.to_string()).collect();
assert_eq!(words, ["4", "9", "12"]);
```

Razlika između tri oblika je jedna od prvih stvari koje u Rustu treba usvojiti: `&v` čita, `&mut v` menja, a `v` troši.

## Koliko šta košta

| Operacija | Cena |
|---|---|
| `v[i]`, `v.get(i)` | O(1) |
| `push`, `pop` | O(1) u proseku |
| `insert(i, x)`, `remove(i)` | O(n), jer se elementi iza pomeraju |
| `swap_remove(i)` | O(1), ali menja redosled |
| `contains(&x)` | O(n) |
| `sort`, `sort_unstable` | O(n log n) |

Česta greška u zadacima je `remove(0)` u petlji, jer svako uklanjanje sa početka pomera ceo niz. Ako se vadi sa oba kraja, pravi izbor je `VecDeque`.

## Vec kao stek

`push` i `pop` rade na istom kraju, pa je `Vec` ujedno i [stek](pojam:stek). Provera zagrada, korak po korak prikazana u zadatku [Valid Parentheses](problem:0020#stek):

```rust
fn balanced(text: &str) -> bool {
    let mut open = Vec::new();
    for c in text.chars() {
        match c {
            '(' => open.push(')'),
            '[' => open.push(']'),
            '{' => open.push('}'),
            _ => {
                if open.pop() != Some(c) {
                    return false;
                }
            }
        }
    }
    open.is_empty()
}

assert!(balanced("([]{})"));
assert!(!balanced("(]"));
assert!(!balanced("(("));
```

## Na šta paziti

- `v[i]` van granica prekida program. Kad nisi siguran, koristi `v.get(i)`.
- Dok postoji referenca na element, niz ne može da se menja, jer bi `push` mogao da ga premesti. Kompajler to odbija, i time sprečava grešku koja je u C++ česta.
- Funkciji koja samo čita daj `&[T]`, a ne `&Vec<T>`. Tako radi i sa običnim nizom i sa isečkom.
