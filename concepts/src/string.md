---
title: String
summary: Tekst koji poseduje svoju memoriju i može da raste, za razliku od pogleda &str.
docs: String | https://doc.rust-lang.org/std/string/struct.String.html
related: tekst, as-bytes, vec, parse, push-i-pop, str-find, kmp, split, format, char-from, repeat, from-utf8, join-i-concat
---
## String i &str

Rust ima dva tipa za tekst, i razlika je ista kao između `Vec<T>` i `&[T]`:

| Tip | Šta je | Kada se koristi |
|---|---|---|
| `String` | Vlasnik teksta, na heap-u, može da raste | Kad se tekst pravi ili čuva |
| `&str` | Pogled na tuđ tekst | Kad se tekst samo čita |

```rust
let mut owned = String::from("abc");
owned.push('d');
owned.push_str("ef");

let view: &str = &owned[1..4]; // bez kopiranja
assert_eq!(view, "bcd");
assert_eq!(owned, "abcdef");
```

LeetCode funkcije dobijaju `String`, jer im se tekst predaje u vlasništvo. Sopstvenoj pomoćnoj funkciji koja samo čita bolje je dati `&str`. Ona tada prima i `&String` i tekst zapisan u kodu.

## Iznutra je niz bajtova

`String` je `Vec<u8>` sa obećanjem da je sadržaj ispravan [UTF-8](pojam:utf-8). Iz toga slede gotovo sve njegove osobine:

- `len()` vraća broj **bajtova**, a ne znakova;
- `push` na kraj je brz, a `insert(0, ...)` pomera ceo sadržaj;
- `with_capacity` izbegava povećavanje usput;
- indeks `s[0]` ne postoji, jer jedan bajt ne mora da bude ceo znak.

```niz
"čaj" u memoriji | [0xC4]:č [0x8D]:č 0x61:a 0x6A:j
```

## Pravljenje teksta

```rust
// Od broja ili bilo čega što može da se ispiše.
assert_eq!(942.to_string(), "942");
assert_eq!(format!("{}-{}", 3, 7), "3-7");

// Od znakova: collect ume da napravi String.
let letters: String = "a1b2".chars().filter(|c| c.is_alphabetic()).collect();
assert_eq!(letters, "ab");

// Od delova.
assert_eq!(["ab", "cd"].concat(), "abcd");
assert_eq!(["ab", "cd"].join(", "), "ab, cd");
```

## Od bajtova nazad do teksta

Kad se radi sa bajtovima, na kraju opet treba tekst. Rust proverava da li su bajtovi ispravan UTF-8, pa je rezultat `Result`:

```rust
let bytes = vec![b'a', b'b'];
assert_eq!(String::from_utf8(bytes).unwrap(), "ab");
assert!(String::from_utf8(vec![0xFF]).is_err());
```

Provera je linearna i vrlo brza. Ako su svi bajtovi ASCII, može se i direktno: `byte as char` daje znak, koji se doda sa `push`.

## Isečci teksta

`&s[a..b]` uzima bajtove od a do b, i to **ne kopira**. Ako granica padne usred znaka, program se prekida:

```rust
let s = "čaj";
assert_eq!(&s[2..], "aj");
assert_eq!(s.get(1..), None); // usred slova č, ali bez prekida
```

Za tekst sastavljen od engleskih slova to ne može da se desi.

## Na šta paziti

- `to_string()` i `clone()` prave kopiju. U petlji to ume da bude najsporiji deo programa.
- `+` troši levi `String` i nastavlja u njegovoj memoriji: `a + "b"`. Levi operand posle toga više ne postoji.
- Poređenje `a == b` poredi sadržaj, a ne adrese, i radi između `String` i `&str`.
