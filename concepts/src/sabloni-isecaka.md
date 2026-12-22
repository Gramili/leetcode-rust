---
title: Slice patterns
serbian: Šabloni isečaka
summary: Uzorci kao [prvi, ostatak @ ..], koji niz istovremeno provere i rastave na delove.
related: match-sa-uslovom, if-let, niz, rekurzija, isecak, split-first
docs: Šabloni isečaka (referenca jezika) | https://doc.rust-lang.org/reference/patterns.html#slice-patterns
docs: Šabloni i poklapanje (knjiga) | https://doc.rust-lang.org/book/ch19-03-pattern-syntax.html
docs: Tip isečka | https://doc.rust-lang.org/std/primitive.slice.html
---
## Šta radi

`match` i `if let` umeju da gledaju i unutar niza. Uzorak u uglastim zagradama opisuje koliko elemenata ima i kakvi su, a usput im daje imena. Zamenjuje proveru dužine i čitanje po indeksu.

```rust
fn describe(numbers: &[i32]) -> String {
    match numbers {
        [] => "prazan".to_string(),
        [one] => format!("samo {one}"),
        [first, .., last] => format!("od {first} do {last}"),
    }
}

assert_eq!(describe(&[]), "prazan");
assert_eq!(describe(&[7]), "samo 7");
assert_eq!(describe(&[3, 8, 11, 2]), "od 3 do 2");
```

## Dve tačke

`..` u uzorku znači „bilo koliko elemenata, pa i nijedan“. Može da stoji na početku, u sredini ili na kraju, ali samo jednom, jer inače ne bi bilo jasno gde koji deo počinje.

Ako je taj deo potreban, dobija ime pomoću znaka `@`:

```niz
[first, rest @ ..] | [3]:first (8) (11) (2)
[rest @ .., last] | (3) (8) (11) [2]:last
```

```rust
let numbers = [3, 8, 11, 2];

if let [first, rest @ ..] = &numbers[..] {
    assert_eq!(*first, 3);
    assert_eq!(rest, [8, 11, 2]);
}

if let [middle @ .., last] = &numbers[..] {
    assert_eq!(middle, [3, 8, 11]);
    assert_eq!(*last, 2);
}
```

`rest` je i sam isečak, pogled na isti niz. Ništa se ne kopira, koliko god niz bio dug.

## Određene vrednosti na određenom mestu

Na svakom mestu može da stoji i konkretna vrednost. Tada uzorak odgovara samo nizovima koji je tu imaju:

```rust
fn command(line: &[&str]) -> String {
    match line {
        ["kraj"] => "izlaz".to_string(),
        ["idi", place] => format!("kreće ka: {place}"),
        ["uzmi", things @ ..] => format!("predmeta: {}", things.len()),
        _ => "nepoznato".to_string(),
    }
}

assert_eq!(command(&["idi", "sever"]), "kreće ka: sever");
assert_eq!(command(&["uzmi", "mapa", "lampa"]), "predmeta: 2");
assert_eq!(command(&["idi"]), "nepoznato");
```

U zadatku [Regular Expression Matching](problem:0010#rekurzija) uzorak `[x, b'*', rest @ ..]` traži bilo koji znak, pa baš zvezdicu. Time su prepoznavanje i rastavljanje obrasca jedan red.

## Rekurzija bez indeksa

Uzorak prirodno deli niz na prvi element i ostatak, baš kako rekurziji treba:

```rust
fn is_sorted(numbers: &[i32]) -> bool {
    match numbers {
        [a, b, ..] if a > b => false,
        [_, rest @ ..] => is_sorted(rest),
        [] => true,
    }
}

assert!(is_sorted(&[2, 3, 7]));
assert!(!is_sorted(&[2, 9, 7]));
```

Prva grana ima i uslov, opisan na stranici [match sa uslovom](pojam:match-sa-uslovom).

## Kompajler proverava dužine

`match` mora da pokrije svaku moguću dužinu. Ako se izostavi prazan niz, program se ne prevodi:

```rust,compile_fail
fn first(numbers: &[i32]) -> i32 {
    match numbers {
        [first, ..] => *first, // greška: nije pokriven slučaj []
    }
}
```

Sa `numbers[0]` bi ista greška ostala skrivena do pokretanja.

## Na šta paziti

- **Redosled grana.** Uža mora da bude pre šire. `[x, rest @ ..]` odgovara svakom nepraznom nizu, pa sve posle nje važi samo za prazan.
- **Dobijaju se reference.** Kad je ulaz `&[i32]`, `first` je `&i32`, pa se za vrednost piše `*first`, ili se referenca odmah skine u uzorku: `[&first, ..]`.
- **`Vec` mora prvo u isečak.** Uzorak radi nad `&[T]`, pa se piše `match numbers.as_slice()` ili `&numbers[..]`.
- **Tekst nema ovakve uzorke.** Prvo ga pretvori u bajtove: [as_bytes](pojam:as-bytes).
