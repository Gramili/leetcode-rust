---
title: sum and product
summary: Metode iteratora koje saberu ili pomnože sve elemente i vrate jedan broj.
related: faktorijel, checked-mul, i64-from, take, flat-map, matematika, fold
docs: Iterator::sum | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.sum
docs: Iterator::product | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.product
docs: Iterator::fold | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.fold
docs: Iterator::try_fold | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.try_fold
---
## Šta rade

`sum` sabere sve što iterator daje, a `product` pomnoži. Oba potroše iterator i vrate jedan broj.

```rust
let nums = [3, 1, 4];
let total: i32 = nums.iter().sum();
let times: i32 = nums.iter().product();
assert_eq!(total, 8);
assert_eq!(times, 12);
```

Nizovi se pritom ne menjaju: `iter()` daje reference, a `sum` i `product` umeju da saberu i reference na brojeve.

## Tip rezultata mora da se kaže

Iz samog poziva se ne vidi u kom tipu treba računati. Tip se zadaje promenljivom, potpisom funkcije ili znakom `::<>`:

```rust
let nums = [3, 1, 4];
let a: i32 = nums.iter().sum(); // uz promenljivu
let b = nums.iter().sum::<i32>(); // uz poziv

fn total(nums: &[i32]) -> i32 {
    nums.iter().sum() // iz potpisa funkcije
}
assert_eq!((a, b), (total(&nums), 8));
```

Bez toga se ne prevodi:

```rust,compile_fail
let nums = [3, 1, 4];
if nums.iter().sum() == 8 {
    println!("osam");
}
```

Kad se rezultat preda funkciji, tip se zaključi iz nje. U zadatku [Permutations](problem:0046#hip) stoji `Vec::with_capacity((1..=n).product())`. Pošto `with_capacity` prima `usize`, množi se u tom tipu.

## Prazan iterator

Zbir ničega je 0, a proizvod ničega je 1. To su vrednosti od kojih sabiranje i množenje kreću:

```rust
let none: [i32; 0] = [];
assert_eq!(none.iter().sum::<i32>(), 0);
assert_eq!(none.iter().product::<i32>(), 1);
```

Zato [faktorijel](pojam:faktorijel) ne traži poseban slučaj za nulu:

```rust
let factorial = |n: u64| (1..=n).product::<u64>();
assert_eq!(factorial(0), 1);
assert_eq!(factorial(5), 120);
```

## Uz map i filter

Najčešće se ne sabiraju sami elementi, nego nešto izvedeno iz njih:

```rust
let words = ["jedan", "dva", "tri"];
let letters: usize = words.iter().map(|w| w.len()).sum();
assert_eq!(letters, 11);

let nums = [5, 2, 8, 1];
let even: i32 = nums.iter().filter(|&&x| x % 2 == 0).sum();
assert_eq!(even, 10);
```

Za brojanje postoji `count`, pa `map(|_| 1).sum()` nije potrebno.

## Prekoračenje

Ni `sum` ni `product` ne pređu sami u veći tip. Ako rezultat ne staje, u razvojnoj verziji program prekine rad, a u optimizovanoj se broj tiho prelomi. Zbir se zato računa u većem tipu:

```rust
let nums = [2_000_000_000, 2_000_000_000];
let total: i64 = nums.iter().map(|&x: &i32| i64::from(x)).sum();
assert_eq!(total, 4_000_000_000);
```

Pretvaranje mora da bude **pre** sabiranja. Izraz `nums.iter().sum::<i32>() as i64` prekorači još u `i32`. Više na stranici [i64::from](pojam:i64-from).

Kod proizvoda veći tip često nije dovoljan, pa se množi sa proverom:

```rust
let product = |nums: &[i64]| {
    nums.iter().try_fold(1_i64, |p, &x| p.checked_mul(x))
};
assert_eq!(product(&[2, 3, 4]), Some(24));
assert_eq!(product(&[i64::MAX, 2]), None);
```

`try_fold` stane na prvom `None`. Vidi i [checked_mul](pojam:checked-mul).

## Iterator od Option i Result

`sum` i `product` rade i kad elementi mogu da izostanu. Rezultat je tada ceo `Option` ili `Result`, i prva greška prekida računanje:

```rust
let total: Result<i32, _> = "3 1 4".split(' ').map(|t| t.parse::<i32>()).sum();
assert_eq!(total, Ok(8));

let broken: Result<i32, _> = "3 x 4".split(' ').map(|t| t.parse::<i32>()).sum();
assert!(broken.is_err());
```

## Veza sa fold

Oba su kraći zapis za `fold`:

```rust
let nums = [3, 1, 4];
assert_eq!(nums.iter().sum::<i32>(), nums.iter().fold(0, |a, x| a + x));
assert_eq!(nums.iter().product::<i32>(), nums.iter().fold(1, |a, x| a * x));
```

`fold` ostaje za sve ostalo: kad se uz zbir pamti još nešto, ili kad se u svakom koraku i množi i sabira, kao kod čitanja broja cifru po cifru.

## Zamke

- **Decimalni brojevi.** Zbir zavisi od redosleda, jer se svaki međurezultat zaokružuje. Poređenje sa `==` ume da razočara.
- **Nula u proizvodu.** Jedna nula poništi sve. Opseg `0..=n` umesto `1..=n` je najčešći uzrok.
- **Zbir samo da bi se uporedio.** Kad se pita da li je zbir veći od granice, petlja koja stane ranije može da uštedi veći deo posla.

## Složenost

O(n), jedan prolaz, bez dodatne memorije. Zbir celih brojeva prevodilac često pretvori u naredbe koje sabiraju više brojeva odjednom, pa je vrlo brz.
