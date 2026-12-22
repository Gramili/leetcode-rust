---
title: abs_diff
summary: Rastojanje dva cela broja, bez opasnosti da oduzimanje izađe iz opsega.
related: matematika, i64-from, ordering, unsigned-abs
docs: i32::abs_diff | https://doc.rust-lang.org/std/primitive.i32.html#method.abs_diff
docs: usize::abs_diff | https://doc.rust-lang.org/std/primitive.usize.html#method.abs_diff
---
## Šta je

`a.abs_diff(b)` vraća koliko su dva broja udaljena, bez obzira na to koji je veći. U matematici se to piše |a − b|.

```rust
assert_eq!(10_i32.abs_diff(3), 7);
assert_eq!(3_i32.abs_diff(10), 7);
assert_eq!((-4_i32).abs_diff(5), 9);
```

Negativan broj pre tačke ide u zagradu. Bez nje bi se znak minus primenio tek na rezultat metode, a ne na broj.

## Čemu služi

Kad se traži **najbliža** vrednost, svaki kandidat se ocenjuje rastojanjem od cilja. Bolji je onaj čije je rastojanje manje:

```rust
let target = 8_i32;
let sums = [2_i32, 13, 7, 15];

let mut best = sums[0];
for sum in sums {
    if sum.abs_diff(target) < best.abs_diff(target) {
        best = sum;
    }
}
assert_eq!(best, 7);
```

Pamti se sam kandidat, a ne rastojanje. Iz kandidata se rastojanje uvek može izračunati, a obrnuto ne može: ne zna se sa koje je strane. Tako radi zadatak [16. 3Sum Closest](problem:0016#gruba_sila).

Isto se kraće zapisuje preko `min_by_key`, gde je ključ rastojanje:

```rust
let best = [2, 13, 7, 15].into_iter().min_by_key(|&sum: &i32| sum.abs_diff(8));
assert_eq!(best, Some(7));
```

## Zašto ne `(a - b).abs()`

Za male brojeve je isto. Kod velikih već samo oduzimanje može da izađe iz opsega, pre nego što `abs` dođe na red:

```rust
let a = 2_000_000_000_i32;
let b = -2_000_000_000_i32;

assert_eq!(a.checked_sub(b), None);          // razlika ne staje u i32
assert_eq!(a.abs_diff(b), 4_000_000_000);    // abs_diff nema taj problem
```

Razlog je tip rezultata. Za `i32` metoda vraća `u32`, koji nema negativne vrednosti, ali zato ide dvostruko dalje. Najveće moguće rastojanje dva `i32` broja u njega staje tačno:

```rust
assert_eq!(i32::MIN.abs_diff(i32::MAX), u32::MAX);
```

Postoji i usamljen slučaj sa samim `abs`: vrednost `i32::MIN` nema pozitivan par u istom tipu, pa `i32::MIN.abs()` prekoračuje opseg. Za apsolutnu vrednost jednog broja to rešava [unsigned_abs](pojam:unsigned-abs).

## Brojevi bez znaka

Kod `usize` je korist još veća, jer oduzimanje manjeg od većeg broja prolazi, a obrnuto ne. Bez `abs_diff` bi uvek trebalo prvo proveriti koji je veći:

```rust
let (l, r) = (2_usize, 9_usize);

assert_eq!(l.checked_sub(r), None);    // l - r bi bilo negativno
assert_eq!(l.abs_diff(r), 7);
assert_eq!(r.abs_diff(l), 7);
```

To je čest slučaj sa indeksima: rastojanje dva mesta u nizu, koraci u mreži ili razlika dve dužine.

## Tip rezultata

Označeni tip daje neoznačen rezultat iste širine: `i32` daje `u32`, a `i64` daje `u64`. Neoznačeni ostaju isti. Zato ovo ne može da se prevede:

```rust,compile_fail
let distance: i32 = 10_i32.abs_diff(3);
```

Ako se rastojanja samo međusobno porede, tip ne smeta. Ako dalje ulaze u račun sa označenim brojevima, pretvori ih u širi tip, na primer sa [i64::from](pojam:i64-from):

```rust
let distance = i64::from(10_i32.abs_diff(3));
assert_eq!(distance - 20, -13);
```

## Kada nije potreban

- Kad je važno **sa koje je strane** broj. Rastojanje gubi znak, a za izbor smera služi `cmp`, opisan na stranici [Ordering](pojam:ordering).
- Kad se unapred zna koji je veći. U sortiranom nizu je `nums[r] - nums[l]` jasnije, ako razlika staje u tip.
- Kod decimalnih brojeva. Oni nemaju `abs_diff`, a ni isti problem sa opsegom, pa se piše `(a - b).abs()`.
