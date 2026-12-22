---
title: strip_prefix
summary: Proverava da li tekst počinje zadatim delom i, ako počinje, vraća ostatak bez njega.
related: while-let, if-let, string, as-bytes, parse, trim, split-once
docs: str::strip_prefix | https://doc.rust-lang.org/std/primitive.str.html#method.strip_prefix
docs: str::strip_suffix | https://doc.rust-lang.org/std/primitive.str.html#method.strip_suffix
docs: str::trim_start_matches | https://doc.rust-lang.org/std/primitive.str.html#method.trim_start_matches
---
## Šta radi

Jedan poziv odgovara na dva pitanja: da li tekst počinje ovim, i šta ostaje kad se to skine. Rezultat je `Option<&str>`.

```rust
assert_eq!("MCMXCIV".strip_prefix("M"), Some("CMXCIV"));
assert_eq!("MCMXCIV".strip_prefix("CM"), None); // nije na početku
assert_eq!("X".strip_prefix("X"), Some(""));    // ostaje prazan tekst
```

Razlika između poslednja dva reda je bitna. `None` znači da početak nije nađen, a `Some("")` da jeste, i da posle njega nema više ničega.

## Ništa se ne kopira

Ostatak je pogled u isti tekst, samo počinje kasnije. Zato je poziv jeftin i za veoma dugačak tekst.

```niz
pre | [M]:rest C M X C I V
posle | ~M [C]:rest M X C I V
```

Pošto je to samo pogled, polazni tekst ostaje ceo i može i dalje da se koristi.

## Skidanje u petlji

Uz [while let](pojam:while-let) se isti deo skida dokle god ga ima:

```rust
let mut rest = "MMMXX";
let mut thousands = 0;
while let Some(shorter) = rest.strip_prefix("M") {
    thousands += 1;
    rest = shorter;
}
assert_eq!(thousands, 3);
assert_eq!(rest, "XX");
```

Na tome počiva jedno od rešenja zadatka [Roman to Integer](problem:0013#pocetak): za svaki zapis iz tabele, od najvećeg, skida se sa početka i dodaje njegova vrednost.

## Zašto ne starts_with i sečenje

Isto može i ovako:

```rust
let s = "broj:42";
let number = if s.starts_with("broj:") { &s[5..] } else { s };
assert_eq!(number, "42");
```

Dužina početka je ovde napisana dvaput, jednom kao tekst i jednom kao 5. Ko promeni jedno, a zaboravi drugo, dobija pogrešan ostatak ili prekid programa. Kod `strip_prefix` te mogućnosti nema:

```rust
let s = "broj:42";
let number = s.strip_prefix("broj:").unwrap_or(s);
assert_eq!(number, "42");
```

## Šta sve može da se traži

Traženi deo može da bude tekst, jedan znak, spisak znakova ili funkcija:

```rust
assert_eq!("-17".strip_prefix('-'), Some("17"));
assert_eq!("+17".strip_prefix(['+', '-']), Some("17"));
assert_eq!("7a".strip_prefix(|c: char| c.is_ascii_digit()), Some("a"));
```

## Srodne metode

| Metoda | Šta radi |
|---|---|
| `strip_suffix` | Isto, ali sa kraja |
| `trim_start_matches` | Skida sa početka sva ponavljanja, i vraća tekst, a ne `Option` |
| `split_once` | Deli tekst na prvom pojavljivanju razdvajača |

```rust
assert_eq!("slika.png".strip_suffix(".png"), Some("slika"));
assert_eq!("0042".trim_start_matches('0'), "42");
assert_eq!("ime=Ana".split_once('='), Some(("ime", "Ana")));
```

Isečci imaju istoimenu metodu, pa isto radi i nad bajtovima: `b"IV".strip_prefix(b"I")`.

## Na šta paziti

**Skida se samo jednom.** Za sva ponavljanja treba petlja ili `trim_start_matches`.

**Prazan početak uvek odgovara.** `s.strip_prefix("")` vraća `Some(s)`, pa petlja `while let` sa praznim tekstom nikad ne bi stala.

**Velika i mala slova se razlikuju.** `"mcm".strip_prefix("M")` je `None`.
