---
title: to_ascii_lowercase and eq_ignore_ascii_case
summary: Pretvaranje engleskih slova u mala ili velika, i poređenje koje zanemaruje veličinu slova.
related: is-ascii-alphanumeric, as-bytes, tekst, string
docs: u8::to_ascii_lowercase | https://doc.rust-lang.org/std/primitive.u8.html#method.to_ascii_lowercase
docs: u8::eq_ignore_ascii_case | https://doc.rust-lang.org/std/primitive.u8.html#method.eq_ignore_ascii_case
docs: str::eq_ignore_ascii_case | https://doc.rust-lang.org/std/primitive.str.html#method.eq_ignore_ascii_case
docs: str::make_ascii_lowercase | https://doc.rust-lang.org/std/primitive.str.html#method.make_ascii_lowercase
---
## Šta radi

`to_ascii_lowercase` vraća malo slovo za veliko englesko slovo, a sve ostalo vraća nepromenjeno. `to_ascii_uppercase` radi obrnuto. Postoje za `u8`, `char`, `str` i `[u8]`.

```rust
assert_eq!(b'Q'.to_ascii_lowercase(), b'q');
assert_eq!(b'q'.to_ascii_lowercase(), b'q');
assert_eq!(b'7'.to_ascii_lowercase(), b'7'); // nije slovo, ostaje
assert_eq!('Ž'.to_ascii_lowercase(), 'Ž');   // nije ASCII, ostaje
assert_eq!("Ana VOLI".to_ascii_lowercase(), "ana voli");
```

Na `u8` i `char` vraća novu vrednost, a na `str` nov `String`. Kad kopija nije potrebna, `make_ascii_lowercase` menja na mestu:

```rust
let mut s = String::from("Panama");
s.make_ascii_lowercase();
assert_eq!(s, "panama");
```

## Kako radi

Veliko i malo slovo se u ASCII razlikuju za tačno 32, a to je jedan bit, treći sleva:

```niz
A = 65 | 0 1 [0] 0 0 0 0 1
a = 97 | 0 1 (1) 0 0 0 0 1
```

Zato je pretvaranje samo postavljanje tog bita, i to samo ako je bajt veliko slovo. Iz istog razloga se nikad ne pokvari znak koji nije slovo: on se ne dira.

## Poređenje bez obzira na veličinu

`eq_ignore_ascii_case` poredi kao da su obe strane prvo pretvorene u mala slova, ali bez pravljenja kopije:

```rust
assert!(b'a'.eq_ignore_ascii_case(&b'A'));
assert!(!b'a'.eq_ignore_ascii_case(&b'b'));
assert!("Content-Type".eq_ignore_ascii_case("content-type"));
assert!(!"ab".eq_ignore_ascii_case("abc"));
```

Za `str` je to pravo poređenje za HTTP zaglavlja, nazive fajlova na Windows-u i komande koje korisnik kuca. Nije za imena na srpskom: `"Č"` i `"č"` po ovom pravilu nisu isti.

## Unicode verzija

`char::to_lowercase` (bez `ascii`) zna sva pisma, ali vraća iterator, jer jedno veliko slovo ponekad postaje dva mala. `str::to_lowercase` pravi `String`. Obe su sporije, i potrebne su samo za tekst van ASCII.

```rust
let s: String = 'Ž'.to_lowercase().collect();
assert_eq!(s, "ž");
assert_eq!("ČAJ".to_lowercase(), "čaj");
```

## Gde se vidi na delu

U zadatku [Valid Palindrome](problem:0125#pokazivaci) dva pokazivača porede znakove sa `eq_ignore_ascii_case`, a [očišćena kopija](problem:0125#kopija) sva slova unapred pretvori sa `to_ascii_lowercase`.

## Na šta paziti

- `to_ascii_lowercase` na `u8` vraća vrednost; poziv bez upotrebe rezultata ne menja ništa. Clippy to prijavljuje.
- Poređenje `a.to_ascii_lowercase() == b.to_ascii_lowercase()` nad dva `str` pravi dve kopije. `eq_ignore_ascii_case` ne pravi nijednu.
- Za uređivanje bez obzira na veličinu slova nema gotove metode; ključ je `|s| s.to_ascii_lowercase()` u `sort_by_key`, ili poređenje bajt po bajt sa `cmp`.
