---
title: is_ascii_alphanumeric
summary: Da li je bajt ili znak englesko slovo ili cifra; i srodne provere is_ascii_digit, is_ascii_alphabetic, is_ascii_punctuation.
related: as-bytes, to-ascii-lowercase-i-eq-ignore-ascii-case, tekst, direktno-adresiranje
docs: u8::is_ascii_alphanumeric | https://doc.rust-lang.org/std/primitive.u8.html#method.is_ascii_alphanumeric
docs: char::is_ascii_alphanumeric | https://doc.rust-lang.org/std/primitive.char.html#method.is_ascii_alphanumeric
docs: char::is_alphanumeric | https://doc.rust-lang.org/std/primitive.char.html#method.is_alphanumeric
---
## Šta radi

`is_ascii_alphanumeric` odgovara na pitanje: da li je ovo slovo od A do Z, od a do z, ili cifra od 0 do 9? Postoji i za `u8` i za `char`, i vraća `bool`.

```rust
assert!(b'a'.is_ascii_alphanumeric());
assert!(b'Q'.is_ascii_alphanumeric());
assert!(b'7'.is_ascii_alphanumeric());
assert!(!b' '.is_ascii_alphanumeric());
assert!(!b'_'.is_ascii_alphanumeric());
assert!('x'.is_ascii_alphanumeric());
assert!(!'č'.is_ascii_alphanumeric()); // nije ASCII
```

U ASCII tabeli to su tri odvojena opsega:

```niz
cifre 48–57 | [0] [1] _ [9]
velika 65–90 | [A] [B] _ [Z]
mala 97–122 | [a] [b] _ [z]
```

## Cela porodica

Svaka provera ima ime koje kaže tačan skup, pa ručno pisanje opsega nije potrebno:

| Metoda | Šta propušta |
|---|---|
| `is_ascii_digit` | `0`–`9` |
| `is_ascii_alphabetic` | `A`–`Z`, `a`–`z` |
| `is_ascii_alphanumeric` | oba skupa iznad |
| `is_ascii_uppercase` / `is_ascii_lowercase` | samo velika / samo mala |
| `is_ascii_hexdigit` | `0`–`9`, `a`–`f`, `A`–`F` |
| `is_ascii_whitespace` | razmak, tab, novi red, `\x0C`, `\r` |
| `is_ascii_punctuation` | `!` do `/`, `:` do `@`, `[` do obrnutog navodnika, `{` do `~` |

```rust
let s = "a1, B2!";
let kept: String = s.chars().filter(char::is_ascii_alphanumeric).collect();
assert_eq!(kept, "a1B2");
let digits = s.bytes().filter(u8::is_ascii_digit).count();
assert_eq!(digits, 2);
```

Metoda prima `&self`, pa se kao funkcija predaje direktno u `filter`, koji daje referencu. U `map` ili `all`, koji daju vrednost, treba zatvorenje: `.all(|b| b.is_ascii_digit())`.

## Zašto ne ručni opseg

Najčešća greška je `c >= b'A' && c <= b'z'`. Između velikih i malih slova u tabeli su `[ \ ] ^ _` i obrnuti navodnik, pa ih ta provera propušta:

```rust
let wrong = |c: u8| (b'A'..=b'z').contains(&c);
assert!(wrong(b'_'));                  // greška
assert!(!b'_'.is_ascii_alphanumeric()); // tačno
```

Ugrađena metoda je i jednako brza: prevodilac je pretvori u nekoliko poređenja bez poziva.

## ASCII ili Unicode

`char::is_alphanumeric` (bez `ascii`) prihvata sva slova i cifre iz Unicode-a: `č`, `ж`, `٣`. Koja je prava zavisi od zadatka. Za LeetCode, koji obično obećava samo ASCII, ascii verzija je brža i ne može da iznenadi. Za imena ljudi i tekst na srpskom treba Unicode verzija.

```rust
assert!('č'.is_alphanumeric());
assert!(!'č'.is_ascii_alphanumeric());
```

## Kada je tabela bolja

Kad se ista provera radi milion puta, a ishod je nepredvidljiv, svaki `if` je pogađanje za procesor. Tabela od 256 mesta, u kojoj za svaki bajt već piše odgovor, menja proveru jednim čitanjem i omogućava kod bez grananja. Vidi [direktno adresiranje](pojam:direktno-adresiranje) i [zbijanje u mestu](problem:0125#zbijanje), gde je to rešenje bilo najbrže.

## Na šta paziti

- Na `u8` metoda postoji, ali na `&u8` u zatvorenju treba ili dereferenca ili poziv preko auto-reference; `b.is_ascii_digit()` radi i za `b: &u8`.
- Na `str` postoji samo `is_ascii` (svi znakovi ASCII), ne i ostale provere. Za njih se prolazi kroz `bytes()` ili `chars()`.
- Sve ove metode su `const fn`, pa smeju u `const` bloku, na primer pri pravljenju tabele.
