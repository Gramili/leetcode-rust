---
title: split_once
summary: Deli tekst na prvom razdvajaču na dva dela, ili kaže da razdvajača nema.
related: split-at, split, strip-prefix, str-find, let-else, rastavljanje-po-gramatici, string
docs: str::split_once | https://doc.rust-lang.org/std/primitive.str.html#method.split_once
docs: str::rsplit_once | https://doc.rust-lang.org/std/primitive.str.html#method.rsplit_once
---
## Šta radi

`split_once` nađe **prvi** razdvajač i vrati ono ispred i ono iza njega. Sam razdvajač ne ulazi ni u jedan deo. Ako ga nema, rezultat je `None`.

```rust
assert_eq!("ime=Ana".split_once('='), Some(("ime", "Ana")));
assert_eq!("a=b=c".split_once('='), Some(("a", "b=c")));
assert_eq!("bez znaka".split_once('='), None);
```

```niz
tekst | 5 3 . 5 (e) 9 3
delovi | {5} {3} {.} {5} _ [9] [3]
```

Oba dela su pogledi u isti tekst: adresa i dužina. Ništa se ne kopira i ne zauzima se memorija.

## Prazan deo nije isto što i None

Razdvajač na kraju ili na početku daje prazan deo. To je druga informacija od „razdvajača nema“:

```rust
assert_eq!("1e".split_once('e'), Some(("1", "")));
assert_eq!("e3".split_once('e'), Some(("", "3")));
assert_eq!("13".split_once('e'), None);
```

U zadatku [Valid Number](problem:0065#definicija) je ta razlika presudna. Tekst `13` je ispravan broj bez izložioca, a `1e` nije ispravan, jer je izložilac započet i ostao prazan.

## Šta sve može da bude razdvajač

Isto kao kod [split](pojam:split) i [str::find](pojam:str-find): znak, tekst, spisak znakova ili funkcija.

```rust
assert_eq!("2E10".split_once(['e', 'E']), Some(("2", "10")));
assert_eq!("a -> b".split_once(" -> "), Some(("a", "b")));
let digit = |c: char| c.is_ascii_digit();
assert_eq!("soba7levo".split_once(digit), Some(("soba", "levo")));
```

## Kad razdvajač ne mora da postoji

Često je drugi deo neobavezan. Tada `unwrap_or` daje zamenu za slučaj `None`:

```rust
fn parts(number: &str) -> (&str, &str) {
    number.split_once('.').unwrap_or((number, ""))
}
assert_eq!(parts("3.14"), ("3", "14"));
assert_eq!(parts("42"), ("42", ""));
assert_eq!(parts("4."), ("4", ""));
```

Poslednja dva reda daju isti oblik rezultata. Ko mora da razlikuje `42` i `4.`, ne sme da koristi ovu zamenu, nego `match`.

Kad bez razdvajača nema smisla nastavljati, zgodan je [let else](pojam:let-else):

```rust
fn port(address: &str) -> Option<u16> {
    let Some((_, port)) = address.rsplit_once(':') else {
        return None;
    };
    port.parse().ok()
}
assert_eq!(port("localhost:8080"), Some(8080));
assert_eq!(port("localhost"), None);
```

## Od kraja

`rsplit_once` seče na **poslednjem** razdvajaču. Za ime fajla je to obično ono što treba:

```rust
let file = "podaci.2026.csv";
assert_eq!(file.split_once('.'), Some(("podaci", "2026.csv")));
assert_eq!(file.rsplit_once('.'), Some(("podaci.2026", "csv")));
```

## Zašto ne split ili find

Isto može i sa `find`, ali se tada dužina razdvajača piše ručno:

```rust
let s = "ime=Ana";
let at = s.find('=').unwrap();
assert_eq!((&s[..at], &s[at + 1..]), ("ime", "Ana"));
```

Ono `+ 1` važi samo za razdvajač od jednog bajta. Kod `split_once` te mogućnosti za grešku nema.

Sa `split` i `collect` u vektor dobijaju se **svi** delovi, pa treba proveriti i koliko ih je. Za tačno dva dela je to više posla i jedno zauzimanje memorije više.

## Na šta paziti

- **Drugi razdvajač ostaje u drugom delu.** Nekad je to greška u podacima, a nekad baš ono što treba. U zadatku [Valid Number](problem:0065#definicija) drugo slovo e ostane u izložiocu i tamo padne na proveri cifara.
- **Razmaci se ne skidaju.** Za `"ime = Ana"` sa razdvajačem `'='` delovi su `"ime "` i `" Ana"`. Dodaj [trim](pojam:trim).
- **Isečci nemaju ovu metodu** u stabilnom Rustu. Za bajtove se traži mesto sa `iter().position(...)`, pa `split_at`.

## Složenost

O(n) u najgorem slučaju, kad razdvajača nema. Inače se čita samo do njega. Memorija je O(1).
