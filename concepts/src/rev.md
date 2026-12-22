---
title: rev
summary: Obilazi elemente od poslednjeg ka prvom, bez pravljenja obrnute kopije.
related: enumerate, string, cifra-po-cifra, niz, rposition, swap-i-reverse
docs: Iterator::rev | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.rev
docs: DoubleEndedIterator | https://doc.rust-lang.org/std/iter/trait.DoubleEndedIterator.html
docs: slice::reverse | https://doc.rust-lang.org/std/primitive.slice.html#method.reverse
---
## Šta radi

`rev()` uzima iterator i okreće mu smer: prvo daje poslednji element, pa pretposlednji, i tako do prvog. Podaci ostaju gde jesu, menja se samo redosled čitanja.

```niz
iter() | 3:1. 8:2. 11:3.
iter().rev() | 3:3. 8:2. 11:1.
```

```rust
let numbers = [3, 8, 11];
let mut seen = Vec::new();
for n in numbers.iter().rev() {
    seen.push(*n);
}

assert_eq!(seen, [11, 8, 3]);
assert_eq!(numbers, [3, 8, 11]); // niz je ostao isti
```

Sam poziv ne košta ništa, jer se ništa ne kopira i ne zauzima memorija.

## Obrtanje teksta

Tekst nema metodu `reverse`, pa se obrće preko znakova. `rev` daje znakove unazad, a `collect` od njih pravi nov `String`:

```rust
let word = "miš";
let reversed: String = word.chars().rev().collect();
assert_eq!(reversed, "šim");
```

Zašto ne preko bajtova? Slovo š zauzima dva bajta, i njihov redosled bi se zamenio. Dobio bi se neispravan tekst. Za same cifre i engleska slova to nije problem.

U zadatku [Reverse Integer](problem:0007#tekst) se tako obrću cifre broja.

## Brojanje unazad

Opseg u Rustu ide samo naviše. `10..0` nije greška, nego **prazan** opseg. Za brojanje unazad se uzme običan opseg i okrene:

```rust
assert_eq!((10..0).count(), 0); // petlja se ne bi izvršila nijednom

let down: Vec<i32> = (0..4).rev().collect();
assert_eq!(down, [3, 2, 1, 0]);
```

Ovo je i najbezbedniji način da se niz obiđe indeksom unazad. Ručna petlja sa `i -= 1` nad tipom `usize` na kraju pokuša da ode ispod nule, i program se prekida.

## rev ili reverse

Nazivi su slični, a rade različito:

| Poziv | Šta radi | Menja podatke |
|---|---|---|
| `v.iter().rev()` | Čita unazad | Ne |
| `v.reverse()` | Obrće niz u mestu | Da |
| `v.iter().rev().cloned().collect()` | Pravi obrnutu kopiju | Ne |

```rust
let mut numbers = vec![3, 8, 11];
numbers.reverse();
assert_eq!(numbers, [11, 8, 3]);
```

Ako se podaci samo jednom pročitaju unazad, dovoljan je `rev`. Ako će obrnut redosled trebati više puta, obrni niz.

## Nad čim može

Iterator mora da ume da daje elemente i sa kraja. Za to služi osobina `DoubleEndedIterator`. Imaju je nizovi, opsezi i znakovi teksta. Nema je, na primer, prolazak kroz `HashMap`, jer tamo redosled ni ne postoji.

Nekad je potrebno znati i **dužinu**. `enumerate` broji od početka, pa da bi se brojevi okrenuli, mora unapred da zna koliko elemenata ima:

```rust
let letters = ['a', 'b', 'c'];
let pairs: Vec<(usize, char)> = letters.into_iter().enumerate().rev().collect();
assert_eq!(pairs, [(2, 'c'), (1, 'b'), (0, 'a')]);
```

Kod `chars()` dužina nije poznata bez čitanja, pa se `"abc".chars().enumerate().rev()` ne prevodi.

## Redosled je bitan

Položaj poziva `rev` u lancu menja rezultat:

```rust
let letters = ['a', 'b', 'c'];

// Prvo obrni, pa broji: redni brojevi u novom redosledu.
let fresh: Vec<_> = letters.iter().rev().enumerate().collect();
assert_eq!(fresh, [(0, &'c'), (1, &'b'), (2, &'a')]);

// take posle rev uzima sa kraja.
let last_two: Vec<_> = letters.iter().rev().take(2).collect();
assert_eq!(last_two, [&'c', &'b']);
```

## Provera palindroma

Iterator može da se uporedi sa samim sobom okrenutim, bez ijedne kopije:

```rust
fn is_palindrome(s: &str) -> bool {
    s.chars().eq(s.chars().rev())
}

assert!(is_palindrome("kapak"));
assert!(!is_palindrome("kaput"));
```

U zadatku [Roman to Integer](problem:0013#zdesna) se čita od kraja, pa je desni sused svakog slova već poznat.
