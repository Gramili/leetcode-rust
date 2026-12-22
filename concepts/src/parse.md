---
title: parse
summary: Pretvara tekst u broj ili drugi tip, i vraća grešku ako tekst nije ispravan.
related: string, cifra-po-cifra, if-let, f64
docs: str::parse | https://doc.rust-lang.org/std/primitive.str.html#method.parse
docs: FromStr | https://doc.rust-lang.org/std/str/trait.FromStr.html
---
## Šta radi

`parse` čita vrednost iz teksta. Pošto tekst može da bude bilo šta, rezultat je `Result`: ili vrednost ili opis greške.

```rust
let good: Result<i32, _> = "942".parse();
assert_eq!(good, Ok(942));

let bad: Result<i32, _> = "9a2".parse();
assert!(bad.is_err());
```

Ciljni tip mora odnekud da se zna. Navodi se uz promenljivu ili u samom pozivu:

```rust
let a: u8 = "7".parse().unwrap();
let b = "7".parse::<u8>().unwrap();
assert_eq!(a, b);
```

Zapis `::<u8>` ima nadimak *turbofish* i sreće se svuda gde kompajler ne može sam da pogodi tip.

## Šta prihvata, a šta ne

Za cele brojeve su pravila stroga: opcioni znak, pa samo cifre.

| Tekst | `parse::<i32>()` |
|---|---|
| `"42"`, `"+42"`, `"-42"`, `"0042"` | Uspeva |
| `""` i `"-"` | Greška, nema cifara |
| `" 42"` | Greška, razmak nije dozvoljen |
| `"42abc"` | Greška, ceo tekst mora da bude broj |
| `"9999999999"` | Greška, ne staje u `i32` |

```rust
assert_eq!("+42".parse(), Ok(42));
assert_eq!("0042".parse(), Ok(42));
assert!(" 42".parse::<i32>().is_err());
assert_eq!(" 42\n".trim().parse(), Ok(42)); // trim prvo skida razmake
```

Za decimalne brojeve (`parse::<f64>()`) dozvoljeni su i tačka i izložilac. Prolaze i reči `inf`, `infinity` i `nan`, sa velikim ili malim slovima, jer su i to vrednosti tipa `f64`. U zadatku [Valid Number](problem:0065#biblioteka) je to glavna zamka.

```rust
assert_eq!("-4.7e2".parse(), Ok(-470.0));
assert!("-inf".parse::<f64>().is_ok());
assert!("NaN".parse::<f64>().is_ok());
assert!(".".parse::<f64>().is_err());
```

## Zašto je greška ponekad odgovor

Prekoračenje nije tiho: umesto pogrešnog broja dobija se `Err`. Zato `parse` može da posluži i kao provera da li broj staje u tip:

```rust
fn fits_i32(digits: &str) -> bool {
    digits.parse::<i32>().is_ok()
}

assert!(fits_i32("2147483647"));
assert!(!fits_i32("2147483648"));
```

Razlog greške se može i razlikovati, preko metode `kind()`:

```rust
use std::num::IntErrorKind;

let error = "99999999999".parse::<i32>().unwrap_err();
assert_eq!(*error.kind(), IntErrorKind::PosOverflow);
```

## Šta sa rezultatom

- `unwrap()`: prekini program ako nije broj. Dobro za probe, loše za podatke koje neko unosi.
- `unwrap_or(0)`: uzmi zamensku vrednost.
- `ok()`: pretvori u `Option`, ako razlog nije bitan.
- `?`: prosledi grešku onome ko je pozvao funkciju.

```rust
fn sum(line: &str) -> Result<i32, std::num::ParseIntError> {
    let mut total = 0;
    for part in line.split(',') {
        total += part.trim().parse::<i32>()?;
    }
    Ok(total)
}

assert_eq!(sum("3, 8, 11"), Ok(22));
assert!(sum("3, x").is_err());
```

## Sopstveni tipovi

`parse` radi za svaki tip koji ima osobinu `FromStr`. Kad se ona napiše za sopstvenu strukturu, i ona može da se čita iz teksta istim pozivom.

## Na šta paziti

- `parse` ne čita broj sa početka dužeg teksta. Ako iza broja ima još nečega, prvo izdvoj cifre.
- Za pretvaranje jednog znaka u cifru ne treba `parse`. Za to služi `'7'.to_digit(10)`.
