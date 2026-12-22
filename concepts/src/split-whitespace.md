---
title: split_whitespace
summary: Deli tekst na reči. Više razmaka zaredom računa kao jedan, a one na krajevima preskače.
related: split, trim, string, tekst, str-find, parse, grupisanje-uzastopnih
docs: str::split_whitespace | https://doc.rust-lang.org/std/primitive.str.html#method.split_whitespace
docs: str::split_ascii_whitespace | https://doc.rust-lang.org/std/primitive.str.html#method.split_ascii_whitespace
---
## Šta radi

Vraća iterator kroz reči. Reč je najduži deo teksta bez praznina:

```rust
let text = "  fly me   to the moon ";
let words: Vec<&str> = text.split_whitespace().collect();
assert_eq!(words, ["fly", "me", "to", "the", "moon"]);
```

Svaka reč je pogled u polazni tekst, dakle adresa i dužina. Slova se ne kopiraju. Ako ti ne treba ceo spisak, nemoj ni da ga praviš: iterator daje reči jednu po jednu.

```rust
assert_eq!("jedan dva tri".split_whitespace().count(), 3);
assert_eq!("jedan dva tri".split_whitespace().nth(1), Some("dva"));
```

## Razlika od split(' ')

[split](pojam:split) seče na **svakom** razdvajaču, pa između dva razmaka zaredom stoji prazan deo. Isto važi i za razmak na početku i na kraju.

```rust
let text = "a  b ";
assert_eq!(text.split(' ').collect::<Vec<_>>(), ["a", "", "b", ""]);
assert_eq!(text.split_whitespace().collect::<Vec<_>>(), ["a", "b"]);
```

| Ulaz | `split(' ')` | `split_whitespace()` |
|---|---|---|
| prazan tekst | jedan prazan deo | ništa |
| samo razmaci | samo prazni delovi | ništa |
| dva razmaka između reči | prazan deo između | ništa između |
| novi red između reči | ne seče | seče |

Prazna reč iz `split_whitespace` ne može da izađe. Zato je prvo slovo svake reči uvek bezbedno pročitati.

## Šta se računa kao praznina

Ne samo običan razmak, nego i tabulator, novi red i druge praznine iz Unicode-a:

```rust
let text = "ime\tprezime\n  grad";
let parts: Vec<&str> = text.split_whitespace().collect();
assert_eq!(parts, ["ime", "prezime", "grad"]);
```

`split_ascii_whitespace` prepoznaje samo uobičajene, jednobajtne praznine. Radi na bajtovima, pa ima manje posla, a za običan tekst daje isto.

## Od kraja

Iterator ume da ide i unazad, i pritom ne čita početak teksta. Poslednja reč se zato dobija i bez spiska:

```rust
let text = "   fly me   to   the moon  ";
assert_eq!(text.split_whitespace().next_back(), Some("moon"));

let back: Vec<&str> = "plavo nebo iznad".split_whitespace().rev().collect();
assert_eq!(back, ["iznad", "nebo", "plavo"]);
```

U zadatku [Length of Last Word](problem:0058#sve_reci) se vidi koliko košta suprotan put: kad se prvo skupe sve reči, pa se iskoristi jedna.

## Čitanje brojeva

Najčešća upotreba van zadataka sa tekstom je red sa više brojeva. Svaka reč se pretvori sa [parse](pojam:parse):

```rust
let line = " 3  14 -5 ";
let nums: Result<Vec<i32>, _> = line.split_whitespace().map(str::parse).collect();
assert_eq!(nums, Ok(vec![3, 14, -5]));
```

`collect` u `Result` staje na prvoj reči koja nije broj i vraća njenu grešku.

## Skupljanje razmaka u jedan

```rust
let text = "  previše   praznina ovde  ";
let clean = text.split_whitespace().collect::<Vec<_>>().join(" ");
assert_eq!(clean, "previše praznina ovde");
```

## Na šta paziti

- **Početni raspored se gubi.** Iz reči se ne vidi koliko je razmaka bilo između njih. Ako je to važno, koristi `split(' ')`.
- **Interpunkcija ostaje uz reč.** `"Zdravo, svete!"` daje `"Zdravo,"` i `"svete!"`.
- **Dužina reči.** `len()` broji bajtove. Za tekst sa slovima kao što je š treba `chars().count()`.

```rust
let word = "kiša";
assert_eq!(word.len(), 5);
assert_eq!(word.chars().count(), 4);
```

## Složenost

Ceo prolaz je O(n). Prva reč se nađe čim se završi, a poslednja, preko `next_back`, čitanjem samo kraja teksta.
