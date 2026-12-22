---
title: from_be_bytes and to_be_bytes
summary: Pretvaraju niz bajtova u ceo broj i nazad, sa zadatim redosledom: prvi bajt je najviši.
related: sabiranje-po-blokovima, as-bytes, pomeranje-bitova, operacije-nad-bitovima, try-from, niz
docs: u64::from_be_bytes | https://doc.rust-lang.org/std/primitive.u64.html#method.from_be_bytes
docs: u64::to_be_bytes | https://doc.rust-lang.org/std/primitive.u64.html#method.to_be_bytes
docs: u64::from_le_bytes | https://doc.rust-lang.org/std/primitive.u64.html#method.from_le_bytes
---
## Šta radi

Broj tipa `u32` zauzima četiri bajta. `from_be_bytes` ga sastavlja od njih, a `to_be_bytes` ga rastavlja:

```rust
let number = u32::from_be_bytes([0x12, 0x34, 0x56, 0x78]);
assert_eq!(number, 0x1234_5678);
assert_eq!(number.to_be_bytes(), [0x12, 0x34, 0x56, 0x78]);
```

Dužina niza je deo tipa: `u32` traži tačno četiri bajta, a `u64` tačno osam. Pogrešna dužina se ne prevodi:

```rust,compile_fail
let number = u32::from_be_bytes([1, 2, 3]);
```

## Koji bajt je prvi

Dva su moguća redosleda, i oba postoje u praksi:

- **be** (*big-endian*): prvi bajt je najviši. Tako pišemo i brojeve na papiru.
- **le** (*little-endian*): prvi bajt je najniži. Tako ih u memoriji drži većina današnjih procesora.

```niz
0x12345678, be | [12] 34 56 (78)
0x12345678, le | (78) 56 34 [12]
```

```rust
assert_eq!(0x1234_5678_u32.to_be_bytes(), [0x12, 0x34, 0x56, 0x78]);
assert_eq!(0x1234_5678_u32.to_le_bytes(), [0x78, 0x56, 0x34, 0x12]);
```

Metode daju isti rezultat na svakom računaru. Postoji i treća varijanta, `from_ne_bytes`, koja koristi redosled samog procesora. Nju treba izbegavati kad se podaci šalju ili čuvaju.

## Tekst kao broj

Osam znakova teksta može da se uzme kao jedan `u64`. Sa redosledom *be* poslednji znak je u najnižem bajtu, baš kao što je poslednja cifra najniža. To je potrebno kad se cifre sabiraju, jer prenos ide od nižih bajtova ka višim:

```rust
let block = u64::from_be_bytes(*b"00000101");
// Kod znaka '0' je 48, u svakom od osam bajtova.
let zeros = u64::from_be_bytes([b'0'; 8]);
assert_eq!(block - zeros, 0x0000_0000_0001_0001);
```

Jedno oduzimanje je pretvorilo svih osam znakova u cifre. Ovako počinje izabrano rešenje za [Add Binary](problem:0067#blokovi). Ceo postupak je na stranici [Sabiranje po blokovima](pojam:sabiranje-po-blokovima).

## Od isečka do niza

Iz isečka se ne može direktno, jer se njegova dužina zna tek pri izvršavanju. Pretvara se sa `try_into`, koji proverava dužinu:

```rust
let text = b"0110101100000101";
let first: [u8; 8] = text[..8].try_into().unwrap();
assert_eq!(&first, b"01101011");

let short: Result<[u8; 8], _> = text[..5].try_into();
assert!(short.is_err());
```

Za početak i kraj isečka postoje metode koje odmah daju niz, i vraćaju `Option`:

```rust
let text = b"0110101100000101";
assert_eq!(text.last_chunk::<8>(), Some(b"00000101"));
assert_eq!(text[..3].last_chunk::<8>(), None);

let (before, last) = text.split_last_chunk::<8>().unwrap();
assert_eq!((before.len(), last), (8, b"00000101"));
```

## Isto ručno

Metoda radi ono što bi uradila petlja sa [pomeranjem bitova](pojam:pomeranje-bitova):

```rust
let bytes = [0x12, 0x34, 0x56, 0x78];
let number = bytes.iter().fold(0_u32, |n, &byte| n << 8 | u32::from(byte));
assert_eq!(number, u32::from_be_bytes(bytes));
```

Sa gotovom metodom je namera jasnija, i ne može da se pogreši broj pomeranja.

## Gde se još koristi

- **Čitanje fajlova i mrežnih poruka.** Format propisuje redosled. Mrežni protokoli uglavnom koriste *be*, a formati nastali na PC računarima često *le*.
- **Poređenje više bajtova odjednom.** Sa redosledom *be* je poređenje brojeva isto što i poređenje teksta po abecedi:

```rust
let a = u32::from_be_bytes(*b"auto");
let b = u32::from_be_bytes(*b"avet");
assert_eq!(a < b, "auto" < "avet");
```

- **Rad po bajtovima.** Broj se rastavi, svaki bajt obradi za sebe i sastavi drugim redom, kao u zadatku [Reverse Bits](problem:0190#tabela).

## Na šta paziti

- **Pogrešan redosled se ne vidi odmah.** Program se prevodi i radi, a broj je pogrešan. Proveri na vrednosti čiji se bajtovi razlikuju, a ne na nuli ili na `0x11111111`.
- **Broj nije tekst.** `u32::from_be_bytes(*b"0101")` nije ni 101 ni 5, nego broj sastavljen od kodova znakova. Vrednost teksta čita [parse](pojam:parse).

## Cena

Na procesoru koji koristi *le*, `from_be_bytes` je jedno čitanje iz memorije i jedna naredba koja obrne bajtove. `from_le_bytes` je samo čitanje.
