---
title: rposition
summary: Traži od kraja, ali vraća mesto brojano od početka.
related: rev, windows, enumerate, partition-point, isecak, position
docs: Iterator::rposition | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.rposition
docs: Iterator::position | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.position
---
## Šta radi

`position` vraća mesto prvog elementa koji ispunjava uslov. `rposition` vraća mesto **poslednjeg** takvog. Slovo r znači *right*, zdesna.

```rust
let nums = [5, 3, 8, 3, 1];
assert_eq!(nums.iter().position(|&x| x == 3), Some(1));
assert_eq!(nums.iter().rposition(|&x| x == 3), Some(3));
assert_eq!(nums.iter().rposition(|&x| x == 7), None);
```

```niz
x == 3 | 5 {3}:position 8 {3}:rposition 1
```

Traženje kreće od kraja i staje na prvom pogotku. Mesto se ipak broji od početka, pa odmah može da se koristi kao indeks.

## Razlika prema rev i position

[rev](pojam:rev) obrne iterator, pa i brojanje. Rezultat je tada udaljenost od kraja:

```rust
let nums = [5, 3, 8, 3, 1];
assert_eq!(nums.iter().rev().position(|&x| x == 3), Some(1)); // od kraja
assert_eq!(nums.iter().rposition(|&x| x == 3), Some(3)); // od početka
assert_eq!(nums.len() - 1 - 1, 3); // ručno pretvaranje
```

Baš u tom pretvaranju se lako pogreši za jedan, i `rposition` ga uklanja.

## Na delu

U zadatku [Next Permutation](problem:0031#obrtanje) se oba traženja rade zdesna. Prvo se traži poslednji par suseda koji raste:

```rust
let nums = [4, 2, 5, 3, 3, 1];
let pivot = nums.windows(2).rposition(|pair| pair[0] < pair[1]);
assert_eq!(pivot, Some(1)); // par 2, 5
```

[windows](pojam:windows) daje parove, a mesto para je mesto njegovog levog člana. Zatim se traži poslednji broj veći od pivota:

```rust
let nums = [4, 2, 5, 3, 3, 1];
let j = nums.iter().rposition(|&x| x > nums[1]);
assert_eq!(j, Some(4)); // desna trojka
```

```niz
nums | 4 [2]:pivot 5 3 {3}:j 1
```

## Kada može da se pozove

Iterator mora da ume dve stvari: da daje elemente sa kraja (`DoubleEndedIterator`) i da unapred zna koliko ih ima (`ExactSizeIterator`). Bez broja elemenata ne bi znao koje je mesto poslednjeg.

Isečci, `Vec` i opsezi to umeju. Iterator posle `filter` ne zna koliko će elemenata ostati, a `chars()` ne zna koliko znakova ima tekst, pa se ovo ne prevodi:

```rust,compile_fail
let text = "a-b-c";
let last = text.chars().rposition(|c| c == '-');
```

Za tekst postoji `rfind`, koji vraća mesto u bajtovima, a može se ići i preko `as_bytes`:

```rust
let text = "a-b-c";
assert_eq!(text.rfind('-'), Some(3));
assert_eq!(text.as_bytes().iter().rposition(|&c| c == b'-'), Some(3));
```

## Srodne metode

- `rfind` na iteratoru vraća sam element, a ne njegovo mesto.
- [partition_point](pojam:partition-point) nalazi granicu polovljenjem, u O(log n), ali samo ako je niz uređen prema uslovu.
- `max_by_key` i `min_by_key` traže najbolji, a ne poslednji.

```rust
let nums = [5, 3, 8, 3, 1];
assert_eq!(nums.iter().rfind(|&&x| x > 2), Some(&3));
```

## Složenost

O(n) u najgorem slučaju, ali vreme zavisi od udaljenosti pogotka od **kraja**. Ako se traženo obično nalazi pri kraju, to je mnogo brže od traženja sleva sa pamćenjem poslednjeg pogotka.
