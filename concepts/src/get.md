---
title: get
summary: Pristup elementu ili delu niza koji umesto prekida programa vraća None.
related: isecak, let-else, operator-upitnik, wrapping-add, checked-add-signed, matrica
docs: slice::get | https://doc.rust-lang.org/std/primitive.slice.html#method.get
docs: slice::get_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.get_mut
docs: Option::and_then | https://doc.rust-lang.org/std/option/enum.Option.html#method.and_then
---
## Šta radi

Zapis `numbers[i]` prekida program ako mesto `i` ne postoji. `numbers.get(i)` umesto toga vraća `Option`: `Some` sa referencom na element, ili `None`.

```rust
let numbers = [10, 20, 30];
assert_eq!(numbers.get(1), Some(&20));
assert_eq!(numbers.get(3), None);
```

Za razliku od provere `if i < numbers.len()`, ovde ne može da se desi da proveriš jedan indeks, a pročitaš drugi. Provera i čitanje su ista radnja.

## Kada uglaste zagrade, a kada get

- **`[i]`** kad je indeks **sigurno** ispravan, na primer brojač petlje do `len()`. Ako ipak nije, to je greška u programu, i bolje je da se odmah vidi.
- **`get(i)`** kad je „nema ga“ običan ishod, a ne greška: sused polja na ivici table, sledeći znak na kraju teksta.

## Table: dva poziva zaredom

U tabeli tipa `Vec<Vec<char>>` mogu da nedostaju i red i kolona. `and_then` nastavlja samo ako je prvi korak uspeo:

```rust
let board = [vec!['a', 'b'], vec!['c', 'd']];
let at = |r: usize, c: usize| board.get(r).and_then(|row| row.get(c));

assert_eq!(at(1, 0), Some(&'c'));
assert_eq!(at(1, 2), None); // nema kolone
assert_eq!(at(2, 0), None); // nema reda
```

Obično poređenje tada odjednom pokriva i ivicu i pogrešnu vrednost: `at(r, c) != Some(&'a')`.

## Levo od nule

Indeksi su `usize` i ne mogu da budu negativni. Zato `c - 1` za `c` jednako nuli prekida program u razvojnom režimu. `wrapping_sub` umesto toga „pređe u krug“ i da najveći mogući broj, a za njega `get` sigurno vraća `None`:

```rust
let row = ['a', 'b'];
let left_of = |c: usize| row.get(c.wrapping_sub(1));

assert_eq!(left_of(1), Some(&'a'));
assert_eq!(left_of(0), None);
assert_eq!(0_usize.wrapping_sub(1), usize::MAX);
```

Tako se sva četiri suseda polja obrađuju istim kodom, bez ijednog posebnog slučaja za ivicu. Isto se postiže sa [checked_add_signed](pojam:checked-add-signed) kad je pomeraj broj sa znakom. Srodne operacije su na stranici [wrapping_add](pojam:wrapping-add).

## Opsezi

`get` prima i opseg, pa vraća deo niza ili teksta. I tu `None` znači da opseg ne staje:

```rust
let numbers = [1, 2, 3, 4];
assert_eq!(numbers.get(1..3), Some(&[2, 3][..]));
assert_eq!(numbers.get(3..6), None); // ne skraćuje se na [4]

// Kod teksta je None i kad bi opseg presekao slovo na pola.
assert_eq!("šal".get(0..2), Some("š")); // š zauzima dva bajta
assert_eq!("šal".get(0..1), None);
```

## get_mut

Isto, samo što daje referencu kroz koju sme da se piše:

```rust
let mut numbers = vec![1, 2, 3];
if let Some(x) = numbers.get_mut(2) {
    *x += 10;
}
assert_eq!(numbers, [1, 2, 13]);
```

Istog imena je i metoda mape: `HashMap::get` vraća vrednost za ključ, ili `None` ako ključa nema.

## Na šta paziti

- Rezultat je **referenca**. Poredi se sa `Some(&x)`, a ne sa `Some(x)`. Kad je potrebna sama vrednost malog tipa, dodaj `.copied()`.
- `get(i).unwrap()` nema smisla: to je `[i]`, samo duže i sa lošijom porukom.
- Ako se `None` nikad ne obradi nego samo prosledi, pogledaj [operator ?](pojam:operator-upitnik).

U zadatku [Word Search](problem:0079#tabela) `get` čuva ivice table, a `get_mut` u [drugom rešenju](problem:0079#oznaka) daje polje na koje se upisuje oznaka.
