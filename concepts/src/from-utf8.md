---
title: String::from_utf8
summary: Pravi tekst od niza bajtova, bez kopiranja, uz proveru da su bajtovi ispravan UTF-8.
related: utf-8, string, as-bytes, char-from, tekst, vec, parse
docs: String::from_utf8 | https://doc.rust-lang.org/std/string/struct.String.html#method.from_utf8
docs: String::into_bytes | https://doc.rust-lang.org/std/string/struct.String.html#method.into_bytes
docs: str::from_utf8 | https://doc.rust-lang.org/std/str/fn.from_utf8.html
---
## Šta radi

Preuzme `Vec<u8>` i od njega napravi [String](pojam:string):

```rust
let bytes = vec![b'1', b'0', b'1'];
assert_eq!(String::from_utf8(bytes), Ok("101".to_string()));
```

`String` je iznutra baš niz bajtova, uz obećanje da su oni ispravan zapis [UTF-8](pojam:utf-8). Zato se bajtovi **ne kopiraju**. Funkcija ih samo pregleda i promeni tip.

## Put tamo i nazad

Obrnuta metoda je `into_bytes`. Zajedno omogućavaju da se tekst promeni na mestu, kao običan niz:

```rust
let text = String::from("1011");

let mut digits = text.into_bytes(); // text više ne postoji
digits[1] = b'1';
digits.reverse();

let text = String::from_utf8(digits).unwrap();
assert_eq!(text, "1111");
```

Ceo put koristi isti komad memorije:

```rust
let text = String::from("1011");
let before = text.as_ptr();
let text = String::from_utf8(text.into_bytes()).unwrap();
assert_eq!(text.as_ptr(), before);
```

Na tome počiva [izmena u mestu](problem:0067#u_mestu) u zadatku Add Binary: zbir se upisuje preko cifara dužeg broja.

## Zašto ne direktno nad String

`String` ne dozvoljava `text[1] = b'1'`. Slovo može da zauzima i dva, tri ili četiri bajta, pa bi promena jednog od njih napravila tekst koji nije ispravan. Zato promena ide preko `Vec<u8>`, a ispravnost se proveri kad bajtovi opet postaju tekst.

```rust,compile_fail
let mut text = String::from("1011");
text[1] = b'1'; // String se ne može indeksirati brojem
```

## Kad bajtovi nisu ispravni

Rezultat je `Result`. Greška kaže dokle je sve bilo u redu, i može da vrati bajtove:

```rust
let error = String::from_utf8(vec![b'o', b'k', 0xFF]).unwrap_err();
assert_eq!(error.utf8_error().valid_up_to(), 2);
assert_eq!(error.into_bytes(), [b'o', b'k', 0xFF]);
```

Kad smo bajtove sami upisali i znamo da su to samo ASCII znakovi, `unwrap` ne može da prekine program. Cifre, engleska slova i znakovi sa tastature imaju kodove ispod 128, i svaki takav bajt je sam za sebe ispravan UTF-8.

Ako podaci dolaze spolja, a svejedno je šta biva sa neispravnim delovima, postoji `from_utf8_lossy`. Ona na njihovo mesto stavlja znak `�`:

```rust
let text = String::from_utf8_lossy(&[b'o', b'k', 0xFF]);
assert_eq!(text, "ok\u{FFFD}");
```

## Samo pogled, bez preuzimanja

Za pozajmljene bajtove služi `std::str::from_utf8`. Ona vraća `&str` nad istom memorijom:

```rust
let bytes: &[u8] = b"2026-12-13";
let year = std::str::from_utf8(&bytes[..4]).unwrap();
assert_eq!(year, "2026");
```

## Ili skupljanje znakova

Isti tekst se može dobiti i od iteratora znakova, uz [char::from](pojam:char-from):

```rust
let digits = [1, 0, 1];
let text: String = digits.iter().map(|&d| char::from(b'0' + d)).collect();
assert_eq!(text, "101");
```

To je kraće i nema `unwrap`. Dobar je izbor kad rezultat ionako tek nastaje. `from_utf8` je bolji kad bajtovi već stoje u `Vec<u8>`, jer tada nema ni novog zauzimanja ni dodavanja znak po znak.

## Na šta paziti

- **Vrednost i znak.** Bajt 1 nije isto što i bajt `b'1'`. Niz `[1, 0, 1]` jeste ispravan UTF-8, ali su to nevidljivi znakovi:

```rust
let text = String::from_utf8(vec![1, 0, 1]).unwrap();
assert_eq!(text, "\u{1}\u{0}\u{1}");
assert_ne!(text, "101");
```

- **Okretanje bajtova** je bezbedno samo za ASCII. Dva bajta slova `č` u obrnutom redu nisu ispravna:

```rust
let mut bytes = String::from("č").into_bytes();
bytes.reverse();
assert!(String::from_utf8(bytes).is_err());
```

## Šta sve provera odbija

Ne samo pogrešan oblik bajtova, nego i predugačke zapise, surogate i brojeve iznad U+10FFFF. Zadatak [UTF-8 Validation](problem:0393#zadatak) traži samo oblik, pa prima i bajtove koje ova funkcija odbija. Razlika je objašnjena na stranici [UTF-8](pojam:utf-8).

Greška razlikuje neispravne bajtove od teksta koji je samo prekinut:

```rust
let cut = std::str::from_utf8(&"č".as_bytes()[..1]).unwrap_err();
assert_eq!(cut.error_len(), None); // možda stiže još

let wrong = String::from_utf8(vec![0xFF, b'a']).unwrap_err().utf8_error();
assert_eq!(wrong.error_len(), Some(1)); // jedan bajt ne valja
```

## Cena

Provera prođe kroz sve bajtove, pa je vreme O(n). Za ASCII gleda više bajtova odjednom, i to je obično mali deo ukupnog posla. Dodatne memorije nema. Postoji i `from_utf8_unchecked`, bez provere, ali samo u `unsafe` bloku: ako bajtovi nisu ispravni, program više nema nikakvih garancija.
