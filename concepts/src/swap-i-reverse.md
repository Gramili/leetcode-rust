---
title: swap and reverse
summary: Metode isečka koje premeštaju elemente u mestu: zamena dva mesta i obrtanje celog dela.
related: isecak, mem-swap, izmena-u-mestu, rev, swap-remove, hipov-algoritam, split-at-mut, transponovanje
docs: slice::swap | https://doc.rust-lang.org/std/primitive.slice.html#method.swap
docs: slice::reverse | https://doc.rust-lang.org/std/primitive.slice.html#method.reverse
docs: slice::rotate_left | https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_left
---
## swap

`swap(a, b)` zameni elemente na dva mesta. Ostali se ne diraju.

```rust
let mut nums = [4, 2, 5, 3];
nums.swap(1, 3);
assert_eq!(nums, [4, 3, 5, 2]);
nums.swap(2, 2); // isto mesto: ništa se ne menja
assert_eq!(nums, [4, 3, 5, 2]);
```

```niz
pre | 4 [2] 5 (3)
posle | 4 (3) 5 [2]
```

Ako neko mesto ne postoji, program puca, isto kao kod `nums[i]`.

## Zašto postoji posebna metoda

[std::mem::swap](pojam:mem-swap) traži dve promenljive reference. Dve takve u isti niz prevodilac ne dozvoljava, jer ne zna da su mesta različita:

```rust,compile_fail
let mut nums = [4, 2, 5, 3];
std::mem::swap(&mut nums[1], &mut nums[3]);
```

Metoda `swap` dobija samo brojeve mesta, pa problema nema. Radi i za tipove koji ne mogu da se kopiraju, na primer `String`:

```rust
let mut names = vec![String::from("Iva"), String::from("Ana")];
names.swap(0, 1);
assert_eq!(names, ["Ana", "Iva"]);
```

## reverse

`reverse` obrne redosled, u mestu. Iznutra su to zamene prvog i poslednjeg, drugog i pretposlednjeg, i tako do sredine.

```rust
let mut nums = [1, 2, 3, 4, 5];
nums.reverse();
assert_eq!(nums, [5, 4, 3, 2, 1]);
```

Pošto je to metoda [isečka](pojam:isecak), može da se obrne samo deo:

```rust
let mut nums = [4, 3, 5, 3, 2, 1];
nums[2..].reverse();
assert_eq!(nums, [4, 3, 1, 2, 3, 5]);
```

```niz
pre | 4 3 [5] [3] [2] [1]
posle | 4 3 {1} {2} {3} {5}
```

Prazan isečak i isečak od jednog elementa su dozvoljeni, i ne menjaju se. Zato za kraj niza ne treba poseban uslov:

```rust
let mut nums = [7, 8];
nums[2..].reverse(); // prazan deo iza poslednjeg mesta
assert_eq!(nums, [7, 8]);
```

## Obrtanje umesto sortiranja

Ako deo niza nigde ne raste, obrnut nigde ne opada, dakle sortiran je. Obrtanje je O(n), a sortiranje u opštem slučaju O(n log n). Na tome počiva rešenje zadatka [Next Permutation](problem:0031#obrtanje): posle zamene se zna kako rep stoji, pa se samo obrne.

## Razlika prema rev i Reverse

Tri slična imena rade tri različite stvari:

- `reverse()` **menja niz**.
- [rev](pojam:rev) ne menja ništa, samo obilazi iterator od kraja.
- [Reverse](pojam:reverse) je omotač koji obrće poređenje, na primer pri sortiranju.

```rust
let mut nums = vec![1, 2, 3];
let backwards: Vec<i32> = nums.iter().rev().copied().collect();
assert_eq!(backwards, [3, 2, 1]);
assert_eq!(nums, [1, 2, 3]); // rev nije dirao niz
nums.reverse();
assert_eq!(nums, backwards);
```

`reverse` ne vraća novi niz, nego `()`. Zato `let b = nums.reverse();` ne daje ono što se očekuje.

## Pomeranje u krug

Tri obrtanja pomeraju ceo niz u krug: obrni početak, obrni ostatak, pa sve zajedno. Za to postoji i gotova metoda, `rotate_left`:

```rust
let mut a = [1, 2, 3, 4, 5];
a[..2].reverse();
a[2..].reverse();
a.reverse();

let mut b = [1, 2, 3, 4, 5];
b.rotate_left(2);
assert_eq!(a, [3, 4, 5, 1, 2]);
assert_eq!(a, b);
```

## Zamena dva dela odjednom

`swap` menja dva elementa, a `swap_with_slice` dva cela isečka iste dužine. Da bi oba bila iz istog niza, prvo se niz podeli sa [split_at_mut](pojam:split-at-mut):

```rust
let mut nums = [1, 2, 3, 4, 5, 6];
let (left, right) = nums.split_at_mut(4);
left[..2].swap_with_slice(right);
assert_eq!(nums, [5, 6, 3, 4, 1, 2]);
```

Ponavljanjem takve zamene se niz pomera ukrug bez ijednog dodatnog niza: [zamena blokova](problem:0189#blokovi).

## Složenost

`swap` je O(1). `reverse` je O(n), sa n / 2 zamena. Nijedna ne traži dodatnu memoriju, pa su osnovni alat za [izmenu u mestu](pojam:izmena-u-mestu).
