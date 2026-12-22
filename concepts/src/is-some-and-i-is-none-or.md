---
title: is_some_and and is_none_or
summary: Uslov nad vrednošću u Option, bez vađenja: „postoji i važi“ ili „ne postoji ili važi“.
related: let-else, if-let, match-sa-uslovom, any-i-all, matches, min-max, operator-upitnik, checked-add-signed, partition-point, take-if
docs: Option::is_some_and | https://doc.rust-lang.org/std/option/enum.Option.html#method.is_some_and
docs: Option::is_none_or | https://doc.rust-lang.org/std/option/enum.Option.html#method.is_none_or
docs: usize::checked_sub | https://doc.rust-lang.org/std/primitive.usize.html#method.checked_sub
---
## Šta radi

Često nije dovoljno znati da li `Option` ima vrednost, nego i da li ta vrednost ispunjava uslov. Dve metode to pitaju odjednom. Razlikuju se samo u odgovoru kad vrednosti **nema**:

| Vrednost | `is_some_and(uslov)` | `is_none_or(uslov)` |
|---|---|---|
| `Some(x)`, uslov važi | `true` | `true` |
| `Some(x)`, uslov ne važi | `false` | `false` |
| `None` | `false` | `true` |

```rust
let age: Option<u32> = Some(20);
assert!(age.is_some_and(|a| a >= 18));
assert!(!None.is_some_and(|a: u32| a >= 18)); // nepoznato nije punoletno

assert!(age.is_none_or(|a| a < 100));
assert!(None.is_none_or(|a: u32| a < 100)); // nema vrednosti, nema ni prigovora
```

Imena se čitaju kao rečenica: „ima je **i** važi“, „nema je **ili** važi“.

## Najbolji do sada

Najčešća upotreba `is_none_or` je traženje najmanjeg ili najvećeg. Prvi kandidat je uvek najbolji, jer nema sa čim da se poredi. Svaki sledeći mora da bude bolji od zapamćenog:

```rust
let parts = ["abcd", "ab", "xy", "abc"];
let mut best: Option<&str> = None;
for part in parts {
    if best.is_none_or(|b| part.len() < b.len()) {
        best = Some(part);
    }
}
assert_eq!(best, Some("ab")); // strogo manje, pa ostaje prvi od jednakih
```

Bez `Option` se najbolja dužina obično postavi na ogroman broj, na primer `usize::MAX`. I to radi, ali se na kraju mora posebno proveriti da li je takva vrednost ostala. Ovde je „ništa nije nađeno“ deo tipa, i kompajler ne dozvoljava da se zaboravi.

## Umesto čega stoji

```rust
let last: Option<i32> = Some(7);
let x = 5;

// Isti uslov, četiri zapisa.
assert!(last.is_some_and(|t| t > x));
assert!(last.map_or(false, |t| t > x));
assert!(matches!(last, Some(t) if t > x));
assert!(match last {
    Some(t) => t > x,
    None => false,
});
```

`map_or(true, …)` je stariji zapis za `is_none_or`. Nova imena su jasnija, jer se ne mora pamtiti šta znači `true` na prvom mestu.

## Uz račun koji može da ne uspe

Posebno je korisna uz `checked_sub`, koji za oduzimanje ispod nule vraća `None` umesto da prekine program:

```rust
let starts = [10, 20, 30];

/// Da li je broj najviše pet iza početka svog odeljka?
fn near_start(starts: &[i32], x: i32) -> bool {
    let after = starts.partition_point(|&s| s <= x);
    after.checked_sub(1).is_some_and(|i| x - starts[i] <= 5)
}

assert!(near_start(&starts, 23)); // odeljak počinje sa 20
assert!(!near_start(&starts, 28));
assert!(!near_start(&starts, 4)); // pre svih odeljaka
```

```niz
x = 23 | 10 {20}:after-1 [30]:after
x = 4  | [10]:after 20 30
```

Za x = 4 [granica](pojam:partition-point) je nula, pa odeljka pre nje nema. `checked_sub` to pretvori u `None`, a `is_some_and` u `false`. Isti obrazac je srce zadatka [Search a 2D Matrix](problem:0074#red_pa_kolona): prvo se nađe red, pa se pita da li broj postoji u njemu.

## Kad vrednost posle treba

Obe metode vraćaju samo `bool`. Ako se vrednost koristi i posle uslova, bolji su [if let](pojam:if-let) ili [let else](pojam:let-else), jer je odmah i izdvoje.

## Na šta paziti

- **Obe uzimaju `Option` u vlasništvo.** Za male tipove koji se kopiraju to nije bitno. Za `Option<String>` prvo pozovi `as_ref`, inače se vrednost potroši:

```rust
let name = Some(String::from("Ana"));
assert!(name.as_ref().is_some_and(|n| n.starts_with('A')));
assert_eq!(name.as_deref(), Some("Ana")); // i dalje je tu
```

- **Verzija Rusta.** `is_some_and` postoji od verzije 1.70, a `is_none_or` od 1.82.

U zadatku [Minimum Window Substring](problem:0076#prozor) se tako pamti najkraći do sada nađen deo.
