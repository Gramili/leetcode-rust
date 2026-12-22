---
title: windows
summary: Svi uzastopni delovi isečka zadate dužine, sa preklapanjem i bez kopiranja.
related: isecak, klizni-prozor, chunks-exact, zip, as-bytes, rposition, chunk-by, position
docs: slice::windows | https://doc.rust-lang.org/std/primitive.slice.html#method.windows
docs: slice::chunks_exact | https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_exact
---
## Šta radi

`windows(k)` daje redom sve delove dužine `k`. Svaki sledeći je pomeren za jedno mesto:

```niz
1. | [3] [5] [2] 8
2. | 3 [5] [2] [8]
```

```rust
let numbers = [3, 5, 2, 8];
let all: Vec<&[i32]> = numbers.windows(3).collect();

assert_eq!(all, [&[3, 5, 2], &[5, 2, 8]]);
```

Delovi su [isečci](pojam:isecak), dakle pogledi na isti niz. Ništa se ne kopira, ma koliko `k` bilo.

## Koliko ih ima

Za niz dužine n ima ih n − k + 1. Kad je niz kraći od `k`, nema nijednog, i to nije greška:

```rust
let numbers = [3, 5];
assert_eq!(numbers.windows(2).count(), 1);
assert_eq!(numbers.windows(3).count(), 0);
```

Zbog toga nestaje jedna česta greška. Petlja `for i in 0..n - k + 1` sa kratkim nizom oduzima ispod nule i prekida program, a `windows` prosto ne uradi ništa.

Dužina 0 nije dozvoljena i prekida program:

```rust,should_panic
let numbers = [3, 5];
let _ = numbers.windows(0);
```

## Susedni parovi

Najčešća upotreba je `windows(2)`: poređenje svakog elementa sa sledećim.

```rust
let numbers = [1, 4, 4, 9];

assert!(numbers.windows(2).all(|pair| pair[0] <= pair[1]));   // sortiran
assert!(numbers.windows(2).any(|pair| pair[0] == pair[1]));   // ima jednakih

let steps: Vec<i32> = numbers.windows(2).map(|p| p[1] - p[0]).collect();
assert_eq!(steps, [3, 0, 5]);
```

Svaki par može da da i jedan element novog niza. Tako se od jednog reda Paskalovog trougla pravi sledeći, u zadatku [Pascal's Triangle](problem:0118#iz_reda_iznad): red od n brojeva ima n − 1 par, tačno koliko novi red ima unutrašnjih brojeva.

Isto može i preko [zip](pojam:zip): `numbers.iter().zip(&numbers[1..])`. Ali `&numbers[1..]` prekida program na praznom nizu, a `windows(2)` ne.

## Pretraga dela u celini

Pošto isečci mogu da se porede, pretraga je jedan red:

```rust
let text = b"sadbutsad";
let word = b"but";
assert_eq!(text.windows(word.len()).position(|w| w == word), Some(3));
```

To je cela [gruba sila u zadatku 28](problem:0028#gruba_sila). Za tekst postoji i gotova metoda [find](pojam:str-find), ali za isečak brojeva ili bajtova ne, pa je ovo uobičajen način.

## Sa tekstom

`&str` nema `windows`, jer znakovi nisu iste dužine u bajtovima. Za engleska slova se koristi [as_bytes](pojam:as-bytes). Za ostala se prvo napravi niz znakova:

```rust
let letters: Vec<char> = "šuma".chars().collect();
let pairs: Vec<String> =
    letters.windows(2).map(|w| w.iter().collect()).collect();
assert_eq!(pairs, ["šu", "um", "ma"]);
```

## Preklapanje ili ne

| Metoda | Delovi niza od 6 za k = 2 | Koliko |
|---|---|---|
| `windows(2)` | 01, 12, 23, 34, 45 | 5 |
| `chunks_exact(2)` | 01, 23, 45 | 3 |

Kad delovi ne smeju da se preklapaju, koristi se [chunks_exact](pojam:chunks-exact). U zadatku [Substring with Concatenation](problem:0030#gruba_sila) se koriste obe: prva daje sve početke, a druga svaki od njih seče na reči.

## Na šta paziti

- **Nije zamena za klizni prozor.** Ako se za svaki deo računa zbir od početka, ukupno je to n · k koraka. [Klizni prozor](pojam:klizni-prozor) stari zbir samo popravi.
- **Samo za čitanje.** `windows_mut` ne postoji, jer bi se dve promenljive reference preklapale, a to Rust ne dozvoljava.
- **Redni broj dela** je mesto njegovog početka, pa `enumerate` odmah daje i indeks.
