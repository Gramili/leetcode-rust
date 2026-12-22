---
title: trim
summary: Skida praznine ili zadate znakove sa krajeva teksta, bez kopiranja.
related: strip-prefix, split-whitespace, str-find, string, tekst, isecak, parse
docs: str::trim | https://doc.rust-lang.org/std/primitive.str.html#method.trim
docs: str::trim_end | https://doc.rust-lang.org/std/primitive.str.html#method.trim_end
docs: str::trim_ascii_end | https://doc.rust-lang.org/std/primitive.str.html#method.trim_ascii_end
docs: str::trim_matches | https://doc.rust-lang.org/std/primitive.str.html#method.trim_matches
---
## Šta radi

`trim` vraća isti tekst bez praznina na početku i na kraju. One u sredini ostaju:

```rust
let text = "  dva  dana \n";
assert_eq!(text.trim(), "dva  dana");
assert_eq!(text.trim_start(), "dva  dana \n");
assert_eq!(text.trim_end(), "  dva  dana");
```

Rezultat je pogled u polazni tekst: druga početna adresa i kraća dužina. Ništa se ne kopira, a polazni tekst ostaje nepromenjen.

```niz
tekst       | ~␣ ~␣ a b ␣ c ~␣
trim        | _ _ {a} {b} {␣} {c} _
trim_end    | (␣) (␣) (a) (b) (␣) (c) _
```

## Na delu: poslednja reč

Kad se razmaci sa kraja uklone, tekst se sigurno završava slovom. Pitanje o poslednjoj reči se tada svede na [traženje](pojam:str-find) poslednjeg razmaka:

```rust
fn last_word(s: &str) -> &str {
    let text = s.trim_end();
    let start = text.rfind(' ').map_or(0, |space| space + 1);
    &text[start..]
}

assert_eq!(last_word("   fly me   to   the moon  "), "moon");
assert_eq!(last_word("more   "), "more");
assert_eq!(last_word("   "), "");
```

To je izabrano rešenje u zadatku [Length of Last Word](problem:0058#odseci).

## Unicode ili ASCII

`trim` prepoznaje sve vrste praznina iz Unicode-a. Zato mora da čita znak po znak. `trim_ascii`, `trim_ascii_start` i `trim_ascii_end` gledaju samo uobičajene: razmak, tabulator, novi red i još dve. Rade na bajtovima, pa su jednostavnije za procesor.

```rust
let text = "cena\u{00A0}"; // razmak koji ne sme da se prelomi
assert_eq!(text.trim_end(), "cena");
assert_eq!(text.trim_ascii_end(), text); // nije ASCII, pa ostaje
```

Porodica `trim_ascii` postoji od Rusta 1.80, i ima je i na isečcima bajtova.

## Drugi znakovi

`trim_matches` skida bilo šta što odgovara zadatom: jedan znak, jedan od nekoliko, ili uslov.

```rust
assert_eq!("**važno**".trim_matches('*'), "važno");
assert_eq!("[1, 2]".trim_matches(['[', ']']), "1, 2");
assert_eq!("12abc34".trim_matches(|c: char| c.is_ascii_digit()), "abc");
assert_eq!("007".trim_start_matches('0'), "7");
```

Skida se **koliko god ih ima**. Ako treba skinuti tačno jedan početak, i pritom znati da li je postojao, koristi se [strip_prefix](pojam:strip-prefix):

```rust
assert_eq!("--opcija".trim_start_matches('-'), "opcija");
assert_eq!("--opcija".strip_prefix('-'), Some("-opcija"));
assert_eq!("opcija".strip_prefix('-'), None);
```

## Unos sa tastature

`read_line` ostavlja znak za novi red na kraju. [parse](pojam:parse) ga ne trpi, pa se pre njega skoro uvek piše `trim`:

```rust
let line = "42\n";
assert!(line.parse::<i32>().is_err());
assert_eq!(line.trim().parse::<i32>(), Ok(42));
```

## Na šta paziti

- **Rezultat se ne upisuje nazad.** `s.trim();` bez dodele ne radi ništa.
- **Pogled zavisi od polaznog teksta.** Ako funkcija treba da vrati nov tekst, potrebno je `to_string()`.
- **Mesta se pomeraju.** Posle `trim_start` mesto 0 više nije početak polaznog teksta. Posle `trim_end` mesta ostaju ista, i zato je u zadacima zgodniji.
- **`trim_matches` sa navodnicima** skida i više navodnika sa iste strane, ako ih ima.

## Složenost

O(broj skinutih znakova). Sredina teksta se ne čita, pa je na dugačkom tekstu sa malo praznina ovo praktično besplatno.
