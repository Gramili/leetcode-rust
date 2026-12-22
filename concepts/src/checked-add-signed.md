---
title: checked_add_signed
summary: Sabira neoznačen broj sa označenim pomerajem i vraća None kad rezultat ne može da postoji, na primer ispod nule.
related: checked-mul, operator-upitnik, unsigned-abs, matrica, try-from, i64-from, let-else, get
docs: usize::checked_add_signed | https://doc.rust-lang.org/std/primitive.usize.html#method.checked_add_signed
docs: usize::wrapping_add_signed | https://doc.rust-lang.org/std/primitive.usize.html#method.wrapping_add_signed
docs: usize::saturating_add_signed | https://doc.rust-lang.org/std/primitive.usize.html#method.saturating_add_signed
---
## Problem koji rešava

Mesto u nizu je `usize`, a taj tip nema negativnih brojeva. Pomeraj levo ili gore je −1, dakle označen broj. Ta dva tipa se ne mogu sabrati direktno:

```rust,compile_fail
let col: usize = 3;
let step: isize = -1;
let next = col + step; // različiti tipovi
```

A ni pretvaranje samo po sebi nije rešenje. Ako je `col` nula, sused levo ne postoji, i to mora negde da se primeti.

`checked_add_signed` radi oba posla: sabere, i kaže `None` ako rezultat nije moguć.

```rust
let col: usize = 3;
assert_eq!(col.checked_add_signed(-1), Some(2));
assert_eq!(col.checked_add_signed(1), Some(4));

let first: usize = 0;
assert_eq!(first.checked_add_signed(-1), None); // levo od početka
```

## Na delu: susedno polje u tabeli

Ovako izgleda ceo korak kroz tabelu, sa sve četiri ivice:

```rust
fn neighbour(
    grid: &[Vec<i32>],
    (row, col): (usize, usize),
    (down, right): (isize, isize),
) -> Option<i32> {
    let r = row.checked_add_signed(down)?; // preko gornje ivice
    let c = col.checked_add_signed(right)?; // preko leve ivice
    grid.get(r)?.get(c).copied() // preko donje i desne
}

let grid = vec![vec![1, 2, 3], vec![4, 5, 6]];
assert_eq!(neighbour(&grid, (0, 0), (0, 1)), Some(2)); // desno
assert_eq!(neighbour(&grid, (1, 1), (-1, 0)), Some(2)); // gore
assert_eq!(neighbour(&grid, (0, 0), (-1, 0)), None); // iznad tabele
assert_eq!(neighbour(&grid, (1, 2), (1, 0)), None); // ispod tabele
```

Posao je podeljen. Ispod nule hvata `checked_add_signed`, a preko kraja `get`. Oba vraćaju `Option`, pa ih [operator ?](pojam:operator-upitnik) spaja bez ijednog `if`.

Isti oblik koriste [Spiral Matrix](problem:0054#oznake) i [Spiral Matrix II](problem:0059#hodanje). Tamo se uz ivicu pita još i da li je polje slobodno.

## Spisak smerova

Kad su pomeraji u nizu, četiri smera se ne pišu četiri puta:

```rust
const AROUND: [(isize, isize); 4] = [(0, 1), (1, 0), (0, -1), (-1, 0)];

/// Koliko suseda ima polje u tabeli date veličine.
fn count(rows: usize, cols: usize, row: usize, col: usize) -> usize {
    AROUND
        .iter()
        .filter_map(|&(down, right)| {
            let r = row.checked_add_signed(down).filter(|&r| r < rows)?;
            let c = col.checked_add_signed(right).filter(|&c| c < cols)?;
            Some((r, c))
        })
        .count()
}

assert_eq!(count(3, 3, 0, 0), 2); // ugao
assert_eq!(count(3, 3, 0, 1), 3); // ivica
assert_eq!(count(3, 3, 1, 1), 4); // sredina
```

Ako su smerovi poređani u krug, kao ovde (desno, dole, levo, gore), skretanje udesno je samo sledeće mesto u nizu: `(turn + 1) % 4`.

## Srodne metode

| Metoda | Kad rezultat nije moguć |
|---|---|
| `checked_add_signed` | vraća `None` |
| `saturating_add_signed` | staje na nuli ili na najvećem broju |
| `wrapping_add_signed` | okrene se u krug, pa 0 − 1 postane najveći broj |

```rust
assert_eq!(0_usize.saturating_add_signed(-1), 0);
assert_eq!(0_usize.wrapping_add_signed(-1), usize::MAX);
```

`wrapping_add_signed` je čest trik: pošto je `usize::MAX` sigurno van tabele, dovoljno je posle toga pitati `r < rows`, i pokrivene su obe ivice. Kraće je, ali onaj ko čita mora da zna zašto radi.

## Drugi načini

- **Računanje u `isize` ili `i32`.** Mesto se čuva kao označen broj, pa je korak običan `+`. Pre čitanja treba proveriti `>= 0` i pretvoriti u `usize`. To radi treće rešenje [zadatka 54](problem:0054#duzine), jer tamo mesto nikad ne izađe iz tabele, osim jednog koraka pre početka.
- **Okvir oko tabele.** Doda se po jedan prazan red i kolona sa svake strane, pa sused uvek postoji. Zgodno kad se kroz istu tabelu prolazi mnogo puta.

## Zamke

- **Tip pomeraja** mora da odgovara: za `usize` je to `isize`, za `u32` je `i32`.
- **Samo donja ivica.** `None` znači da je rezultat ispod nule ili preveliki za tip. Da li je mesto **u tabeli**, i dalje mora neko da proveri.
- **Starije verzije.** Metoda postoji od Rusta 1.66.
