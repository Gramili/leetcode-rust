---
title: as_bytes
summary: Tekst gledan kao niz bajtova: pristup po indeksu u jednom koraku, bez kopiranja.
related: string, tekst, niz, char-from
docs: str::as_bytes | https://doc.rust-lang.org/std/primitive.str.html#method.as_bytes
docs: Bajtovi, znakovi i grafeme (knjiga) | https://doc.rust-lang.org/book/ch08-02-strings.html#bytes-scalar-values-and-grapheme-clusters
---
## Šta radi

Tekst u Rustu nema indeks: `s[2]` se ne prevodi. `as_bytes()` daje pogled na iste podatke kao na isečak bajtova, `&[u8]`, a on indeks ima. Ništa se ne kopira, pa je poziv besplatan.

```niz
tekst | a b c
bajtovi | 97 98 99
```

```rust
let s = String::from("abc");
let bytes = s.as_bytes();

assert_eq!(bytes[2], 99);
assert_eq!(bytes[2], b'c'); // isto, ali čitljivo
assert_eq!(bytes.len(), 3);
```

Zapis `b'c'` je broj tipa `u8`: kod znaka c. Postoji i `b"abc"`, ceo niz bajtova.

## Kada je ispravno

Zapis UTF-8 znakove iz engleskog alfabeta, cifre i uobičajene znakove čuva u po jednom bajtu. To je skup **ASCII**, sa kodovima od 0 do 127. Ako zadatak garantuje takav ulaz, bajt i znak su isto.

Ostala slova zauzimaju dva do četiri bajta, i tada pojedinačan bajt ne znači ništa:

```rust
assert_eq!("č".as_bytes(), [0xC4, 0x8D]);
assert!("abc".is_ascii());
assert!(!"čaj".is_ascii());
```

## Zašto ne chars

`s.chars().nth(i)` takođe daje i-ti znak, ali svaki put čita od početka. U petlji od toga nastaje O(n²). Drugi način, `s.chars().collect::<Vec<char>>()`, daje indekse i ispravan je za svaki tekst, ali kopira sve i za svaki znak troši četiri bajta.

| Način | i-ti element | Dodatna memorija |
|---|---|---|
| `s.as_bytes()[i]` | O(1) | Nema |
| `s.chars().nth(i)` | O(i) | Nema |
| `Vec<char>` | O(1) | 4 bajta po znaku |

## Računanje sa znakovima

Bajt je običan broj, a kodovi slova i cifara su uzastopni. Zato može da se računa:

```rust
assert_eq!(b'e' - b'a', 4);  // peto slovo, brojanje od nule
assert_eq!(b'7' - b'0', 7);  // vrednost cifre
assert_eq!(b'a' + 2, b'c');
assert!(b'7'.is_ascii_digit());
assert_eq!(b'Q'.to_ascii_lowercase(), b'q');
```

Kao indeks u niz mora da se koristi `usize`, pa se bajt pretvara: `usize::from(byte)` ili `byte as usize`.

## Prolazak

Za čitanje redom ni `as_bytes` nije potreban. Metoda `bytes()` daje vrednosti, a ne reference:

```rust
let vowels = "leetcode".bytes().filter(|b| b"aeiou".contains(b)).count();
assert_eq!(vowels, 4);
```

## Na šta paziti

- `u8` nema negativne vrednosti. Ako je `byte` manji od `b'0'`, izraz `byte - b'0'` u razvojnoj verziji prekida program. Prvo proveri da je cifra.
- Pogled traje dok traje i tekst. Dok postoji, tekst ne može da se menja.
- Ispis bajta daje broj. Za znak napiši `byte as char`.
