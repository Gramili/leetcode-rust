---
title: str::find
summary: Vraća mesto prvog pojavljivanja reči, znaka ili znaka koji ispunjava uslov, ili None.
related: string, tekst, kmp, windows, strip-prefix, split, shift-and, trim
docs: str::find | https://doc.rust-lang.org/std/primitive.str.html#method.find
docs: str::rfind | https://doc.rust-lang.org/std/primitive.str.html#method.rfind
docs: str::match_indices | https://doc.rust-lang.org/std/primitive.str.html#method.match_indices
docs: Pattern | https://doc.rust-lang.org/std/str/pattern/trait.Pattern.html
---
## Šta radi

```rust
let text = "sadbutsad";

assert_eq!(text.find("sad"), Some(0));
assert_eq!(text.find("but"), Some(3));
assert_eq!(text.find("xyz"), None);
assert_eq!(text.rfind("sad"), Some(6));   // poslednje pojavljivanje
```

Vraća `Option<usize>`. Nema posebnog broja kao što je -1, pa ne može da se zaboravi provera. Kad zadatak ipak traži -1, dodaje se `map_or`:

```rust
let at = "leetcode".find("leeto").map_or(-1, |i| i as i32);
assert_eq!(at, -1);
```

## Šta sve može da se traži

Argument ne mora da bude tekst. Može i znak, spisak znakova ili uslov:

```rust
let text = "cena: 42 din";

assert_eq!(text.find(':'), Some(4));
assert_eq!(text.find(['0', '2', '4']), Some(6));
assert_eq!(text.find(|c: char| c.is_ascii_digit()), Some(6));
```

Iste vrste argumenata primaju i `contains`, `split`, `starts_with`, `replace` i [strip_prefix](pojam:strip-prefix).

## Mesto je u bajtovima

Broj koji se vrati nije redni broj slova, nego **bajta**. Za engleska slova je to isto, za naša nije:

```rust
let text = "šuma";
assert_eq!(text.find('u'), Some(2));            // š zauzima dva bajta
assert_eq!(text.chars().position(|c| c == 'u'), Some(1));
```

To je namerno: bajt je baš ono što je potrebno za sečenje, i rez je uvek na ispravnom mestu.

```rust
let text = "ključ=vrednost";
let at = text.find('=').unwrap();
assert_eq!(&text[..at], "ključ");
assert_eq!(&text[at + 1..], "vrednost");

// Za ovaj slučaj postoji i gotova metoda.
assert_eq!(text.split_once('='), Some(("ključ", "vrednost")));
```

## Sva pojavljivanja

`match_indices` daje sva, ali bez preklapanja: posle pogotka nastavlja iza njega.

```rust
let all: Vec<usize> = "sadbutsad".match_indices("sad").map(|(i, _)| i).collect();
assert_eq!(all, [0, 6]);

assert_eq!("aaaa".match_indices("aa").count(), 2);   // 0 i 2, a ne i 1
```

Kad su potrebna i preklopljena, traži se od sledećeg mesta, ili se koristi [KMP](pojam:kmp).

Kad se traži od sredine, rezultat se broji od početka **isečka**, pa početak treba dodati:

```rust
let text = "sadbutsad";
let next = text[1..].find("sad").map(|i| i + 1);
assert_eq!(next, Some(6));
```

## Koliko je brzo

Za tekst kao argument `find` koristi algoritam Two-Way. Vreme je O(m + n) i u najgorem slučaju, a dodatna memorija O(1). Na običnom tekstu često preskoči i celu dužinu reči odjednom. Koraci su prikazani u [zadatku 28](problem:0028#ugradjeno), a brojke u [poređenju](problem:0028#poredjenje).

## Jedan znak, sa oba kraja

`rfind` traži zdesna i vraća mesto poslednjeg pojavljivanja, opet brojano od početka. Znak se javlja tačno jednom kad su ta dva mesta ista:

```rust
fn once(text: &str, c: char) -> bool {
    let first = text.find(c);
    first.is_some() && first == text.rfind(c)
}

assert!(once("ananas", 's'));
assert!(!once("ananas", 'n'));   // mesta 1 i 3
assert!(!once("ananas", 'x'));   // nema ga
```

Na tome počiva [izabrano rešenje zadatka 387](problem:0387#krajevi).

## Na šta paziti

- **Prazan tekst se nalazi svuda.** `"abc".find("")` je `Some(0)`.
- **Razlikuje velika i mala slova.** `"Sad".find("sad")` je `None`.
- **Samo za tekst.** Za niz bajtova ili brojeva ova metoda ne postoji. Tamo se koristi [windows](pojam:windows) i `position`.
- **Kad ti mesto ne treba**, `contains` jasnije kaže šta se pita.
