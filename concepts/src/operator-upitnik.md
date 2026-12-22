---
title: ? operator
serbian: Operator ?
summary: Izvadi vrednost iz Option ili Result, a ako je nema, odmah vrati None ili grešku iz funkcije.
related: let-else, if-let, parse, checked-mul, checked-add-signed
docs: Znak ? za greške (knjiga) | https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html#the--operator-shortcut
docs: Gde sme da stoji ? (knjiga) | https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html#where-to-use-the--operator
docs: Precizna pravila (referenca) | https://doc.rust-lang.org/reference/expressions/operator-expr.html#the-try-propagation-expression
---
## Čemu služi

Kad se radi u više koraka, a svaki može da ne uspe, posle svakog treba proveriti ishod. Ako nije uspeo, ni cela funkcija nema rezultat. Znak `?` iza izraza radi tačno to:

- za `Some(x)` vrednost izraza je `x`, i nastavlja se dalje;
- za `None` se **cela funkcija** odmah završava i vraća `None`.

```rust
/// Zbir prva dva elementa, ako postoje.
fn sum_of_two(numbers: &[i32]) -> Option<i32> {
    let first = numbers.first()?;
    let second = numbers.get(1)?;
    Some(first + second)
}

assert_eq!(sum_of_two(&[3, 8, 5]), Some(11));
assert_eq!(sum_of_two(&[3]), None);
```

## Šta zamenjuje

Izraz `let second = numbers.get(1)?;` je skraćeno od:

```rust
fn second(numbers: &[i32]) -> Option<i32> {
    let second = match numbers.get(1) {
        Some(value) => value,
        None => return None,
    };
    Some(*second)
}

assert_eq!(second(&[3, 8]), Some(8));
assert_eq!(second(&[]), None);
```

Nema skrivenog bacanja greške, kao u nekim drugim jezicima. To je običan `return`, i na svakom mestu gde funkcija može ranije da stane stoji vidljiv znak.

## Sa tipom Result

Isto važi i za `Result`: iz `Ok(x)` se izvadi `x`, a `Err` se vrati iz funkcije. Greška se usput može i pretvoriti u tip koji funkcija vraća.

```rust
use std::num::ParseIntError;

fn add(a: &str, b: &str) -> Result<i32, ParseIntError> {
    Ok(a.parse::<i32>()? + b.parse::<i32>()?)
}

assert_eq!(add("4", "38"), Ok(42));
assert!(add("4", "x").is_err());
```

## Kroz rekurziju

Posebno je koristan u [rekurziji](pojam:rekurzija). Kad najdublji poziv otkrije grešku, treba prekinuti i sve koji čekaju. Pošto svaki iza poziva ima `?`, `None` se sam prenese do prvog.

```rust
/// Dubina niza oblih zagrada, ili None ako neka nije zatvorena.
/// Vraća i neobrađen ostatak teksta.
fn depth(mut rest: &[u8]) -> Option<(usize, &[u8])> {
    let mut deepest = 0;
    while let Some(inside) = rest.strip_prefix(b"(") {
        let (inner, after) = depth(inside)?; // greška iznutra ide pravo napolje
        rest = after.strip_prefix(b")")?; // nema para: i to je greška
        deepest = deepest.max(inner + 1);
    }
    Some((deepest, rest))
}

assert_eq!(depth(b"(())()"), Some((2, &b""[..])));
assert_eq!(depth(b"(()"), None);
```

Ista dva znaka `?` nose rešenje zadatka 20 u sceni [Rekurzija](problem:0020#rekurzija).

## Gde sme da stoji

Samo u funkciji koja i sama vraća odgovarajući tip. Kad LeetCode potpis vraća `bool` ili `i32`, u njoj `?` ne može da se upotrebi:

```rust,compile_fail
fn starts_with_zero(numbers: &[i32]) -> bool {
    *numbers.first()? == 0 // greška: funkcija ne vraća Option
}
```

Uobičajen izlaz je pomoćna funkcija koja vraća `Option`, a glavna samo protumači ishod:

```rust
fn starts_with_zero(numbers: &[i32]) -> bool {
    fn check(numbers: &[i32]) -> Option<bool> {
        Some(*numbers.first()? == 0)
    }
    check(numbers).unwrap_or(false)
}

assert!(starts_with_zero(&[0, 4]));
assert!(!starts_with_zero(&[]));
```

## Zamke

- **Mešanje tipova.** U funkciji koja vraća `Option` ne može `?` na `Result`, i obrnuto. Prelazi se sa `.ok()` ili `.ok_or(greška)`.
- **Zaboravljen `Some` na kraju.** Znak `?` vadi vrednost iz omotača, pa rezultat treba ponovo umotati.
- **Zatvaranje.** Unutar `|x| ...` znak `?` izlazi samo iz tog zatvaranja, a ne iz funkcije oko njega.
- **Kad za `None` treba nešto drugo.** Ako umesto prosleđivanja vraćaš posebnu vrednost ili nastavljaš petlju, koristi [let else](pojam:let-else).
