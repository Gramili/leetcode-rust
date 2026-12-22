---
title: format!
summary: Pravi tekst po šablonu. Isti šabloni važe i za println! i write!, a umeju da dopune nulama i poravnaju.
related: string, char-from, parse, with-capacity, enum
docs: format! | https://doc.rust-lang.org/std/macro.format.html
docs: std::fmt, opis šablona | https://doc.rust-lang.org/std/fmt/index.html
docs: write! | https://doc.rust-lang.org/std/macro.write.html
---
## Šta radi

`format!` popuni šablon vrednostima i vrati nov [String](pojam:string). Uzvičnik znači da je to makro, pa prevodilac proverava šablon: broj vrednosti i to da li svaka ume da se ispiše.

```rust
let (name, count) = ("rok", 3);
assert_eq!(format!("{} {}", name, count), "rok 3");
assert_eq!(format!("{name} {count}"), "rok 3"); // ime pravo u šablonu
assert_eq!(format!("{} je {}", 2 + 2, "četiri"), "4 je četiri");
```

U vitičaste zagrade sme samo ime promenljive, a ne i izraz. Za izraz se koristi prazno `{}` i vrednost posle zareza.

## Dopunjavanje i poravnanje

Iza dvotačke ide kako se vrednost ispisuje:

| Šablon | Značenje | Rezultat za 42 |
|---|---|---|
| `{:5}` | širina 5, brojevi desno | `···42` |
| `{:<5}` | levo | `42···` |
| `{:^6}` | na sredini | `··42··` |
| `{:05}` | dopuni nulama | `00042` |
| `{:+}` | uvek sa znakom | `+42` |
| `{:b}` | binarno | `101010` |
| `{:x}` | heksadecimalno | `2a` |

Tačka u tabeli označava razmak.

```rust
assert_eq!(format!("{:05}", 42), "00042");
assert_eq!(format!("{:<5}|", 42), "42   |");
assert_eq!(format!("{:b}", 42), "101010");
assert_eq!(format!("{:.2}", 3.14159), "3.14"); // dve decimale
assert_eq!(format!("{:02}:{:02}", 7, 5), "07:05");
```

Širina je **najmanja** širina. Duži broj se ne seče: `format!("{:02}", 123)` je `123`.

## Širina iz promenljive

Znak dolara posle imena znači da je širina vrednost te promenljive:

```rust
let width = 8;
assert_eq!(format!("{:0width$}", 49), "00000049");
assert_eq!(format!("{:0width$}", 49, width = 4), "0049");
```

U zadatku [Multiply Strings](problem:0043#blokovi) se broj čuva u blokovima od osam cifara. Najviši se ispisuje sa širinom 1, dakle bez dopune, a ostali sa širinom 8. Blok 49 u sredini mora da bude `00000049`, inače rezultat izgubi šest cifara.

## `{}` i `{:?}`

Prvi je za korisnika, a drugi za onog ko traži grešku. Drugi postoji i za nizove, `Option` i sve tipove sa `#[derive(Debug)]`:

```rust
assert_eq!(format!("{:?}", vec![1, 2]), "[1, 2]");
assert_eq!(format!("{:?}", Some("a")), "Some(\"a\")");
assert_eq!(format!("{}", "a"), "a");
assert_eq!(format!("{:?}", "a"), "\"a\"");
```

`{:#?}` isto ispiše u više redova, što je zgodno za ugnežđene strukture.

## write! umesto format!

`format!` svaki put zauzme memoriju za nov `String`. Kad se tekst sastavlja deo po deo, bolje je dopisivati u jedan:

```rust
use std::fmt::Write;

let mut text = String::with_capacity(16);
for (i, cell) in [1, 49, 7].iter().enumerate() {
    let width = if i == 0 { 1 } else { 4 };
    write!(text, "{cell:0width$}").unwrap();
}
assert_eq!(text, "100490007");
```

`write!` vraća `Result`, jer isti makro služi i za fajlove, gde pisanje može da ne uspe. Upis u `String` uvek uspe, pa je `unwrap` ovde bezbedan. Bez reda `use std::fmt::Write;` se kod ne prevodi.

## Porodica makroa

| Makro | Gde ide tekst |
|---|---|
| `format!` | u nov `String` |
| `print!`, `println!` | na ekran |
| `eprintln!` | na izlaz za greške |
| `write!`, `writeln!` | u postojeći tekst ili fajl |
| `panic!`, `assert!` | u poruku o grešci |

## Na šta paziti

- **Vitičasta zagrada u tekstu** se piše dvaput: `{{` i `}}`.
- **Spajanje u petlji.** `text = format!("{text}{c}")` svaki put prepiše ceo tekst, pa je petlja O(n²). Koristi `push`, `push_str` ili `write!`.
- **Jedan znak ili gotov tekst.** Za njih je `push` ili `to_string` jednostavnije.

```rust
assert_eq!(format!("{{{}}}", 5), "{5}");
```

## Cena

Šablon se obrađuje pri prevođenju, ali ispis broja i dalje traži deljenje za svaki par cifara, a nov `String` traži zauzimanje memorije. U petlji koja se izvršava milion puta to je često najskuplji deo.
