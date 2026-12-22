---
title: repeat
summary: Tekst ili niz ponovljen k puta, u jednom potezu. Za k = 0 je rezultat prazan, pa ivični slučajevi nestaju.
related: string, with-capacity, clone, vec, format
docs: str::repeat | https://doc.rust-lang.org/std/primitive.str.html#method.repeat
docs: slice::repeat | https://doc.rust-lang.org/std/primitive.slice.html#method.repeat
docs: std::iter::repeat_n | https://doc.rust-lang.org/std/iter/fn.repeat_n.html
---
## Šta radi

`repeat(k)` pravi nov `String` u kom je tekst napisan k puta zaredom:

```rust
assert_eq!("ab".repeat(3), "ababab");
assert_eq!(".".repeat(5), ".....");
assert_eq!("ab".repeat(0), "");
```

Dužina rezultata je unapred poznata, pa se memorija zauzme jednom. To je brže i kraće od petlje koja dodaje znak po znak.

## Red šahovske table

U zadatku [N-Queens](problem:0051#svi_redosledi) jedan red table ima damu u koloni `col`, a ostalo su tačke. Levo ih ima `col`, desno `n - 1 - col`:

```rust
fn line(n: usize, col: usize) -> String {
    ".".repeat(col) + "Q" + &".".repeat(n - 1 - col)
}

assert_eq!(line(4, 1), ".Q..");
assert_eq!(line(4, 0), "Q..."); // levo nula tačaka
assert_eq!(line(4, 3), "...Q"); // desno nula tačaka
```

```niz
red za kolonu 1 | ~. {Q} ~. ~.
```

Ivice ne traže poseban uslov, jer je nula ponavljanja prazan tekst.

Znak `+` između tekstova traži `String` levo i `&str` desno. Zato ispred drugog `repeat` stoji `&`. Svaki `repeat` pravi svoj tekst, pa ovaj red zauzima memoriju više puta. Kad se isti redovi koriste često, bolje je napraviti ih jednom i [kopirati](pojam:clone), kao u rešenju [sa bitmaskama](problem:0051#bitmaske).

Drugi način je da se napravi red od samih tačaka, pa zameni jedan znak:

```rust
let mut line = ".".repeat(4);
line.replace_range(1..2, "Q");
assert_eq!(line, ".Q..");
```

## Niz umesto teksta

Ista metoda postoji i za [isečke](pojam:isecak), i vraća `Vec`:

```rust
assert_eq!([1, 2].repeat(3), [1, 2, 1, 2, 1, 2]);
```

Kad se ponavlja samo **jedan** element, običnije je `vec!`:

```rust
assert_eq!(vec![0; 4], [0].repeat(4));
```

## Bez nove memorije

`repeat` uvek pravi nov tekst. Ako se ponavljanje samo prolazi ili dodaje na nešto što već postoji, bolji je iterator:

```rust
use std::iter::repeat_n;

let mut text = String::from("ime");
text.extend(repeat_n('.', 4));
assert_eq!(text, "ime....");
```

`std::iter::repeat(x)` bez broja ponavlja beskonačno, pa ide uz [take](pojam:take). `repeat_n` postoji od Rusta 1.82.

Za poravnavanje pri ispisu ne treba ni to, jer [format!](pojam:format) ume sam:

```rust
assert_eq!(format!("{:.<7}", "ime"), "ime....");
```

## Na šta paziti

- **Metoda je teksta, a ne znaka.** `'.'` nema `repeat`, a `"."` ima. Za `char` služi `repeat_n` ili `'.'.to_string().repeat(k)`.
- **Ogroman broj.** Ako dužina rezultata ne staje u `usize`, program se prekida.
- **Niz nizova.** `vec![vec!['.'; n]; n]` radi isto što i ponavljanje, i svaki red je **prava kopija**. Promena jednog ne menja ostale.

## Složenost

O(k · m) za tekst dužine m, i za vreme i za memoriju: toliko znakova ima rezultat.
