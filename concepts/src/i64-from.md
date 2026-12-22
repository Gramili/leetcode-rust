---
title: i64::from
summary: Pretvaranje manjeg celobrojnog tipa u i64 koje sigurno čuva vrednost, što prevodilac proverava.
related: matematika, abs-diff, niz, sum-i-product, try-from, f64, char-from
docs: From | https://doc.rust-lang.org/std/convert/trait.From.html
docs: impl From<i32> for i64 | https://doc.rust-lang.org/std/primitive.i64.html#impl-From%3Ci32%3E-for-i64
docs: Numeric cast (as) | https://doc.rust-lang.org/reference/expressions/operator-expr.html#numeric-cast
---
## Šta je

Rust nikad sam ne meša tipove brojeva. Da bi se `i32` sabrao sa `i64`, jedan mora izričito da se pretvori u drugi:

```rust,compile_fail
let small: i32 = 5;
let big: i64 = 10;
let sum = small + big;
```

`i64::from(x)` je pretvaranje koje **uvek uspeva i uvek čuva vrednost**. Postoji samo za tipove čija svaka vrednost staje u `i64`.

```rust
let small: i32 = 5;
let big: i64 = 10;
assert_eq!(i64::from(small) + big, 15);
assert_eq!(i64::from(-7_i32), -7);
```

## Čemu služi u zadacima

LeetCode skoro uvek daje brojeve kao `i32`, a njihov zbir ili proizvod ne mora da stane u isti tip. Najveća vrednost je 2.147.483.647. Pre računanja se zato brojevi prošire:

```rust
let nums = [1_000_000_000_i32; 4];

let sum: i64 = nums.iter().map(|&x| i64::from(x)).sum();
assert_eq!(sum, 4_000_000_000);
```

Bez toga se u razvojnoj verziji program prekine, a u optimizovanoj se broj podrazumevano prelije bez upozorenja. Koliko to može da zavara pokazuje zadatak [18. 4Sum](problem:0018#zadatak). Prelivena vrednost je baš ona koja se tamo traži:

```rust
let x = 1_000_000_000_i32;
let wrapped = x.wrapping_mul(4);

assert_eq!(wrapped, -294_967_296);
```

## Proširi pre računanja

Najčešća greška je pretvaranje gotovog rezultata. Zagrada odlučuje u kom tipu se računa:

```rust
let (a, b) = (2_000_000_000_i32, 2_000_000_000_i32);

// i64::from(a + b) bi prvo sabralo u i32, i tu bi već bilo kasno.
assert_eq!(a.checked_add(b), None);
assert_eq!(i64::from(a) + i64::from(b), 4_000_000_000);
```

Dovoljno je da jedan učesnik bude proširen, ali tada i drugi mora da se pretvori, jer tipovi moraju da budu isti. Prevodilac na to podseti.

## Razlika od `as`

`x as i64` za `i32` daje isti rezultat. Razlika je u tome šta se dešava kad pretvaranje **nije** bezbedno:

```rust
let big = 4_000_000_000_i64;

// as se uvek prevodi, ali odbaci bitove koji ne staju.
assert_eq!(big as i32, -294_967_296);
assert_eq!(-1_i32 as u32, 4_294_967_295);
```

`From` u takvom slučaju jednostavno ne postoji, pa se greška vidi pri prevođenju:

```rust,compile_fail
let big = 4_000_000_000_i64;
let small = i32::from(big);
```

| Pretvaranje | Kad vrednost ne staje |
|---|---|
| `i64::from(x)` | ne prevodi se, ako to uopšte može da se desi |
| `i32::try_from(x)` | vraća `Err`, pa se greška obradi |
| `x as i32` | tiho daje drugi broj |

Pravilo: naviše `from`, naniže `try_from`. `as` ostaje za slučajeve kad je iz zadatka jasno da vrednost staje, i tada to treba napisati u komentaru.

```rust
assert_eq!(i32::try_from(42_i64), Ok(42));
assert!(i32::try_from(4_000_000_000_i64).is_err());
```

## Kao funkcija

`i64::from` je obična funkcija, pa može da se prosledi tamo gde se očekuje zatvorenje. To radi i za obične nizove, koji imaju svoju metodu `map`:

```rust
let four = [1_i32, 2, 3, 4];

assert_eq!(four.map(i64::from), [1_i64, 2, 3, 4]);

let wide: Vec<i64> = vec![5_i32, 6].into_iter().map(i64::from).collect();
assert_eq!(wide, [5, 6]);
```

Kod `iter()` stižu reference, a `i64::from` prima vrednost. Tada se dodaje `copied()`:

```rust
let nums = vec![5_i32, 6];
let sum: i64 = nums.iter().copied().map(i64::from).sum();
assert_eq!(sum, 11);
```

## `into`

Ko ima `From`, dobija i obrnuti zapis `into()`. Tip tada mora da se zna iz okoline:

```rust
let small: i32 = 5;
let big: i64 = small.into();
assert_eq!(big, 5);
```

U računu je `i64::from(x)` čitljivije, jer se ciljni tip vidi na licu mesta.

## Šta nema `from`

Za `usize` ne postoji `i64::from`, iako na današnjim računarima deluje prirodno. Širina tipa `usize` zavisi od računara, a na 64-bitnom njegove najveće vrednosti ne staju u `i64`:

```rust,compile_fail
let index: usize = 3;
let wide = i64::from(index);
```

Za dužine i indekse se zato koristi `i64::try_from(index)`, ili `index as i64` kad je poznato da je niz kratak.

Iz istog razloga ne postoji ni `i64::from` za `u64`. Za `u32` postoji, jer svaka njegova vrednost staje.

## Cena

Proširenje je jedna jednostavna instrukcija, a često ni toliko. Jedino vidljivo je da niz od `i64` zauzima dvostruko više memorije nego isti niz od `i32`. Zato se na velikim nizovima brojevi proširuju pri računanju, a ne unapred.

Kad broj možda ne staje, koristi se [try_from](pojam:try-from).
