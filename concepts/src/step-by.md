---
title: step_by
summary: Prolazak koji uzima svaki n-ti element, počev od prvog.
related: ciklus-i-korak, enumerate, niz, podeli-pa-vladaj, chunks-exact, chunks
docs: Iterator::step_by | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.step_by
docs: Range | https://doc.rust-lang.org/std/ops/struct.Range.html
---
## Šta radi

Opseg `0..10` daje svaki broj. Sa `step_by(3)` uzima se prvi, pa se svaki put preskače na treći sledeći.

```niz
0..10 | 0 1 2 3 4 5 6 7 8 9
step_by(3) | {0} ~1 ~2 {3} ~4 ~5 {6} ~7 ~8 {9}
```

```rust
let numbers: Vec<i32> = (0..10).step_by(3).collect();
assert_eq!(numbers, [0, 3, 6, 9]);

// Početak opsega određuje i ostatak: ovde su brojevi oblika 3k + 1.
let shifted: Vec<i32> = (1..10).step_by(3).collect();
assert_eq!(shifted, [1, 4, 7]);
```

To je zamena za petlju `for (i = 1; i < 10; i += 3)` iz drugih jezika. U Rustu takva petlja ne postoji, a uz `step_by` se ne može zaboraviti uvećanje brojača.

## Kraj ne mora da se pogodi

Opseg se završava pre gornje granice, kao i uvek. Ako poslednji skok pređe preko nje, petlja jednostavno staje:

```rust
assert_eq!((0..10).step_by(4).collect::<Vec<i32>>(), [0, 4, 8]);
assert_eq!((0..8).step_by(4).collect::<Vec<i32>>(), [0, 4]);   // 8 ne ulazi
assert_eq!((0..=8).step_by(4).collect::<Vec<i32>>(), [0, 4, 8]); // sa = ulazi
```

Prazan opseg daje prazan prolazak, pa poseban slučaj nije potreban.

## Radi i nad drugim iteratorima

`step_by` nije metoda opsega, nego svakog iteratora. Može da preskače i elemente niza ili znakove teksta:

```rust
let nums = [3, 8, 11, 2, 7, 15];
let even_places: Vec<i32> = nums.iter().copied().step_by(2).collect();
assert_eq!(even_places, [3, 11, 7]);

let letters: String = "PAYPALISHIRING".chars().skip(1).step_by(6).collect();
assert_eq!(letters, "ASG"); // indeksi 1, 7 i 13
```

`skip(1)` ovde bira od kog elementa se kreće. Redosled je bitan: `step_by(6).skip(1)` bi izbacio prvi **izabrani** element.

Iterator preko opsega ume da skoči direktno, jer se sledeći broj izračuna sabiranjem. Kod znakova teksta preskočeni elementi se ipak moraju pročitati. Ako se do elemenata dolazi indeksom, skakanje po opsegu je zato bolji izbor.

## Primer: Eratostenovo sito

Za svaki prost broj p se precrtavaju njegovi umnošci, dakle brojevi na razmaku p:

```rust
fn primes_below(n: usize) -> Vec<usize> {
    let mut prime = vec![true; n];
    for p in 2..n {
        if prime[p] {
            for multiple in (p * p..n).step_by(p) {
                prime[multiple] = false;
            }
        }
    }
    (2..n).filter(|&i| prime[i]).collect()
}

assert_eq!(primes_below(30), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
```

U zadatku [Zigzag Conversion](problem:0006#indeksi) se istim oblikom, `(row..n).step_by(cycle)`, nabrajaju slova koja pripadaju jednom redu.

## Korak mora da bude pozitivan

`step_by(0)` bi bila beskonačna petlja na istom mestu, pa poziv odmah prekida program:

```rust,should_panic
let _ = (0..10).step_by(0); // prekida program
```

Ako se korak računa, kao 2k − 2 za k redova, proveri pre petlje da nije nula.

Korak je tipa `usize`, pa ni negativan nije moguć. Za prolazak unazad se opseg prvo obrne:

```rust
let down: Vec<i32> = (0..10).rev().step_by(3).collect();
assert_eq!(down, [9, 6, 3, 0]);
```

## Na šta paziti

- `(0..10).rev().step_by(3)` i `(0..10).step_by(3).rev()` ne moraju da daju iste brojeve. Prvi kreće od 9, a drugi obrće niz 0, 3, 6, 9.
- Za uzastopne grupe elemenata, a ne pojedinačne, bolji je [chunks(n)](pojam:chunks): on daje isečke od po n elemenata.

Korak može i da raste: u zadatku [Merge k Sorted Lists](problem:0023#parovi) se posle svakog kruga udvostruči.
