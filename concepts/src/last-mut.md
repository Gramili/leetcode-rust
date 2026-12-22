---
title: last_mut
summary: Vraća poslednji element niza tako da sme da se menja, ili None ako je niz prazan.
related: vec, isecak, push-i-pop, as-mut-i-as-ref, match-sa-uslovom, mut-option, intervali, grupisanje-uzastopnih
docs: slice::last_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.last_mut
docs: slice::last | https://doc.rust-lang.org/std/primitive.slice.html#method.last
docs: slice::split_last_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.split_last_mut
---
## Šta radi

`last_mut` daje pristup poslednjem elementu. Vrednost ostaje u nizu, a dobija se referenca preko koje se može menjati:

```rust
let mut nums = vec![3, 1, 4];
if let Some(last) = nums.last_mut() {
    *last += 10;
}
assert_eq!(nums, [3, 1, 14]);
```

```niz
pre   | 3 1 4
posle | 3 1 {14}
```

Niz može da bude prazan, pa je rezultat `Option<&mut T>`. Prazan slučaj ne može da se zaboravi, jer se do elementa dolazi samo kroz `Some`:

```rust
let mut empty: Vec<i32> = Vec::new();
assert_eq!(empty.last_mut(), None);
```

Bez ove metode bi pisalo `nums[nums.len() - 1]`. To kod praznog niza prekida program, jer 0 − 1 ne staje u `usize`.

## Nastavi poslednju grupu ili počni novu

Ovo je obrazac zbog kog se metoda najčešće sreće. Rezultat se gradi kao niz grupa, a novi element pripada ili poslednjoj ili novoj:

```rust
fn merge(sorted: &[(i32, i32)]) -> Vec<(i32, i32)> {
    let mut merged: Vec<(i32, i32)> = Vec::new();
    for &(start, end) in sorted {
        match merged.last_mut() {
            Some(group) if start <= group.1 => group.1 = group.1.max(end),
            _ => merged.push((start, end)),
        }
    }
    merged
}

assert_eq!(merge(&[(1, 3), (2, 6), (8, 9)]), [(1, 6), (8, 9)]);
```

Grana `_` pokriva dva slučaja odjednom: grupe još nema, ili postoji ali ne odgovara. U oba se radi isto. [Uslov u grani](pojam:match-sa-uslovom) je taj koji ih spaja. Tako rade rešenja zadataka [Merge Intervals](problem:0056#sortiranje) i [Insert Interval](problem:0057#dodaj_sortiraj).

Isti oblik broji uzastopna ponavljanja:

```rust
let mut runs: Vec<(char, usize)> = Vec::new();
for c in "aabccc".chars() {
    match runs.last_mut() {
        Some((letter, count)) if *letter == c => *count += 1,
        _ => runs.push((c, 1)),
    }
}
assert_eq!(runs, [('a', 2), ('b', 1), ('c', 3)]);
```

## Zašto prevodilac dozvoljava push

U grani `_` se niz menja dok je još u toku `match` nad referencom na njegov element. To je dozvoljeno zato što se ta referenca u grani `_` nigde ne koristi, pa pozajmica tu više ne traje.

Ako se referenca sačuva i koristi posle `push`, prevodilac to odbija:

```rust,compile_fail
let mut nums = vec![1, 2];
let last = nums.last_mut().unwrap();
nums.push(3); // greška: nums je još pozajmljen
*last = 9;
```

Razlog nije formalnost. `push` može da preseli ceo niz na drugo mesto u memoriji, i referenca bi ostala da pokazuje na staro.

## Deo niza

Metoda pripada [isečku](pojam:isecak), pa radi i nad delom. `nums[..count].last_mut()` je poslednji od prvih `count`, što je korisno kad se gotov deo rezultata čuva na početku istog niza:

```rust
let mut nums = [5, 6, 7, 8];
let count = 2;
if let Some(last) = nums[..count].last_mut() {
    *last = 60;
}
assert_eq!(nums, [5, 60, 7, 8]);
assert_eq!(nums[..0].last_mut(), None);
```

## Srodne metode

- `last` daje referencu samo za čitanje.
- `first` i `first_mut` rade isto na početku.
- [`pop`](pojam:push-i-pop) poslednji element **izvadi** iz niza, pa ga daje u vlasništvo.
- `split_last_mut` daje poslednji i sve ostale istovremeno, pa mogu da se menjaju zajedno:

```rust
let mut nums = [1, 2, 3];
if let Some((last, rest)) = nums.split_last_mut() {
    rest[0] += *last; // oba dela su dostupna
    *last = 0;
}
assert_eq!(nums, [4, 2, 0]);
```

## Na šta paziti

- **Zvezdica.** Kod brojeva je `last` referenca, pa se menja sa `*last = ...`. Kod polja u paru ili strukturi zvezdica nije potrebna: `group.1 = ...`.
- **Ime.** Postoji i metoda iteratora `last()`, koja prođe kroz ceo iterator da bi došla do poslednjeg. `nums.last()` je odmah, a `nums.iter().map(...).last()` nije.

## Složenost

O(1): poznati su početak i dužina, pa se mesto poslednjeg odmah izračuna.
