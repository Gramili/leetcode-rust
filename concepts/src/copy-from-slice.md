---
title: copy_from_slice
summary: Prepisuje ceo isečak preko drugog iste dužine, u jednom potezu.
related: isecak, vec, splice, split-at-mut, extend, izmena-u-mestu, copy-within
docs: slice::copy_from_slice | https://doc.rust-lang.org/std/primitive.slice.html#method.copy_from_slice
docs: slice::clone_from_slice | https://doc.rust-lang.org/std/primitive.slice.html#method.clone_from_slice
docs: slice::copy_within | https://doc.rust-lang.org/std/primitive.slice.html#method.copy_within
---
## Šta radi

Levo je mesto u koje se upisuje, a u zagradi ono što se prepisuje:

```rust
let mut line = [b' '; 8];
line[2..5].copy_from_slice(b"abc");
assert_eq!(&line, b"  abc   ");
```

```niz
pre | _ _ _ _ _ _ _ _
posle | _ _ {a} {b} {c} _ _ _
```

Ništa se ne pomera i niz ne menja dužinu. Stari sadržaj na tim mestima se prepiše. Po tome se razlikuje od [splice](pojam:splice), koji može da umetne više ili manje elemenata nego što izbaci.

## Dužine moraju biti iste

Ako nisu, program se prekida:

```rust
let result = std::panic::catch_unwind(|| {
    let mut a = [0; 3];
    a.copy_from_slice(&[1, 2]);
});
assert!(result.is_err());
```

Zato se levi isečak obično pravi od dužine desnog:

```rust
let mut line = vec![b' '; 10];
let word = "reka";
let at = 3;
line[at..at + word.len()].copy_from_slice(word.as_bytes());
assert_eq!(line, b"   reka   ");
```

Prekid je koristan. Pogrešna formula za mesto se tako otkrije odmah, a ne tek u pogrešnom rezultatu.

## Na delu

U zadatku [Text Justification](problem:0068#mesta) se red napravi odmah pun razmaka, a zatim se svaka reč prepiše na izračunato mesto. Praznine se ne upisuju, nego ostanu tamo gde reči nisu pale:

```rust
let mut line = vec![b' '; 9];
for (at, word) in [(0, "a"), (4, "red"), (8, "b")] {
    line[at..at + word.len()].copy_from_slice(word.as_bytes());
}
assert_eq!(String::from_utf8(line).unwrap(), "a   red b");
```

## Zašto ne petlja

```rust
let source = [1, 2, 3];
let mut target = [0; 3];
for (to, from) in target.iter_mut().zip(&source) {
    *to = *from;
}
assert_eq!(target, source);
```

Rezultat je isti, i prevodilac često napravi isti program. Prednost metode je što se namera vidi iz imena, što je provera dužine samo jedna, i što [zip](pojam:zip) kod različitih dužina ćutke stane ranije.

## Srodne metode

| Metoda | Kada |
|---|---|
| `copy_from_slice` | elementi se kopiraju prosto, kao brojevi i bajtovi (`Copy`) |
| `clone_from_slice` | elementi imaju samo `Clone`, kao `String` |
| `copy_within` | izvor i cilj su u istom nizu |
| `fill` | sva mesta dobijaju istu vrednost |
| `extend_from_slice` | dodavanje na kraj vektora |

```rust
let mut a = [1, 2, 3, 4, 5];
a.copy_within(0..3, 2); // delovi smeju i da se preklapaju
assert_eq!(a, [1, 2, 1, 2, 3]);
a[..2].fill(9);
assert_eq!(a, [9, 9, 1, 2, 3]);
```

## Isti niz sa obe strane

Cilj se menja, a izvor čita, pa ne mogu oba da budu iz istog niza:

```rust,compile_fail
let mut a = [1, 2, 3, 4];
a[..2].copy_from_slice(&a[2..]);
```

Rešenja su `copy_within`, ili [split_at_mut](pojam:split-at-mut) kad su delovi razdvojeni:

```rust
let mut a = [1, 2, 3, 4];
let (left, right) = a.split_at_mut(2);
left.copy_from_slice(right);
assert_eq!(a, [3, 4, 3, 4]);
```

## Na šta paziti

- **Tekst se ne menja direktno.** `String` ne daje izmenjive bajtove bez `unsafe`, jer bi mogao da nastane neispravan tekst. Radi se nad `Vec<u8>`, pa se na kraju pretvori sa `String::from_utf8`.
- **Prazan vektor sa kapacitetom nema mesta za upis.** `Vec::with_capacity(8)` ima dužinu 0. Treba `vec![0; 8]`.

## Složenost

O(n) za n elemenata, bez nove memorije. Za bajtove i brojeve se prepisuje ceo blok odjednom, pa je cena po elementu veoma mala.
