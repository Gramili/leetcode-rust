---
title: char::from
summary: Pretvara bajt u znak. Zajedno sa to_digit i from_digit pokriva put između cifre i njenog zapisa.
related: as-bytes, string, tekst, cifra-po-cifra, i64-from, parse
docs: char::from | https://doc.rust-lang.org/std/primitive.char.html#impl-From%3Cu8%3E-for-char
docs: char::from_digit | https://doc.rust-lang.org/std/primitive.char.html#method.from_digit
docs: char::to_digit | https://doc.rust-lang.org/std/primitive.char.html#method.to_digit
---
## Šta radi

`char::from` od bajta pravi znak sa istim kodom:

```rust
assert_eq!(char::from(65), 'A');
assert_eq!(char::from(b'7'), '7');
```

Zapis `b'7'` je bajt, tip `u8` sa vrednošću 55. Zapis `'7'` je znak, tip `char`. Bajt zauzima jedan bajt, a znak uvek četiri, jer `char` može da bude bilo koje slovo bilo kog pisma.

Svaki `u8` odgovara nekom znaku, pa pretvaranje uvek uspe. Zato je dostupno kroz `from`, bez `Option`.

## Cifra i njen znak

Vrednost 7 i znak `'7'` nisu isto: kod znaka `'7'` je 55. Kodovi cifara su uzastopni, pa se između njih ide sabiranjem i oduzimanjem koda nule:

```rust
let digit = 7_u8;
assert_eq!(char::from(b'0' + digit), '7');
assert_eq!(b'7' - b'0', 7);
```

Isto važi za slova, dok se ne pređe kraj abecede:

```rust
let third = char::from(b'a' + 2);
assert_eq!(third, 'c');
```

Najčešća greška je `char::from(digit)` bez dodavanja nule. Prevodi se, ali daje znak sa kodom 7, koji se i ne vidi:

```rust
assert_eq!(char::from(7), '\u{7}');
assert_ne!(char::from(7), '7');
```

## from_digit i to_digit

Biblioteka ima i metode koje rade sa samom vrednošću, u bilo kojoj osnovi do 36. Vraćaju `Option`, jer cifra može da ne postoji:

```rust
assert_eq!(char::from_digit(7, 10), Some('7'));
assert_eq!(char::from_digit(11, 16), Some('b'));
assert_eq!(char::from_digit(11, 10), None);

assert_eq!('7'.to_digit(10), Some(7));
assert_eq!('x'.to_digit(10), None);
```

Sigurnije su, a `b'0' + digit` je kraće kad je cifra već proverena. Za vrednost veću od 9 drugi način tiho daje pogrešan znak: posle `'9'` dolazi `':'`.

## Od cifara do teksta

Iterator znakova se skuplja pravo u [String](pojam:string). Tako se završavaju rešenja zadatka [Multiply Strings](problem:0043#mesto_i_j):

```rust
let digits = [5, 6, 0, 8, 8];
let text: String = digits.iter().map(|&d| char::from(b'0' + d)).collect();
assert_eq!(text, "56088");
```

Obrnuti smer, od teksta ka ciframa, ide preko [as_bytes](pojam:as-bytes) ili `bytes`:

```rust
let digits: Vec<u8> = "56088".bytes().map(|c| c - b'0').collect();
assert_eq!(digits, [5, 6, 0, 8, 8]);
```

## Sa većim brojevima

Za `u32` ne postoji `char::from`, jer nije svaki broj znak. Postoji `char::from_u32`, koji vraća `Option`:

```rust
assert_eq!(char::from_u32(0x010D), Some('č'));
assert_eq!(char::from_u32(0xD800), None); // ovaj kod nije dodeljen znaku
```

U suprotnom smeru uspeva uvek:

```rust
assert_eq!(u32::from('č'), 0x010D);
assert_eq!('č' as u32, 269);
```

## from ili as

`b'7' as char` radi isto što i `char::from(b'7')`. Razlika je u tome šta se desi kad se promeni tip: `as` će ćutke odseći višak bitova, a `from` će javiti grešku pri prevođenju. Isto pravilo je objašnjeno na stranici [i64::from](pojam:i64-from).

## Na šta paziti

- **Bajt nije uvek znak.** U tekstu `"č"` su dva bajta. `char::from` nad svakim od njih daje dva pogrešna znaka. Za takav tekst koristi `chars()`.
- **Kodovi od 128 do 255.** `char::from(232)` je `'è'`, po tabeli Unicode, a ne ono što taj bajt znači u UTF-8 zapisu.

```rust
assert_eq!(char::from(232), 'è');
assert_eq!("č".len(), 2);
assert_eq!("č".chars().count(), 1);
```

## Cena

Nikakva: bajt se samo proširi na četiri bajta.
