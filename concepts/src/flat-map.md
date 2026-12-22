---
title: flat_map
summary: Svaki element pretvara u više njih, a sve dobijene grupe nadovezuje u jedan niz.
related: enumerate, hashset, push-i-pop, vec, pokretna-linija, chain
docs: Iterator::flat_map | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.flat_map
docs: Iterator::flatten | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.flatten
---
## Šta radi

`map` od svakog elementa napravi tačno jedan. Kad od jednog treba da nastane više, ili nijedan, koristi se `flat_map`. Funkcija za svaki element vrati nešto kroz šta može da se prođe, a `flat_map` sve te grupe spoji jednu za drugom.

```niz
ulaz | [1] [2] [3]
grupe | 1 10 (2) (20) 3 30
```

```rust
let out: Vec<i32> = [1, 2, 3].into_iter().flat_map(|x| [x, x * 10]).collect();
assert_eq!(out, [1, 10, 2, 20, 3, 30]);
```

Sa `map` bi rezultat bio niz nizova:

```rust
let nested: Vec<[i32; 2]> = [1, 2, 3].into_iter().map(|x| [x, x * 10]).collect();
assert_eq!(nested, [[1, 10], [2, 20], [3, 30]]);
```

`flat_map(f)` je isto što i `map(f).flatten()`.

## Svaki sa svakim

Najčešća upotreba su sve kombinacije iz dva spiska. To su dve ugnežđene petlje zapisane kao lanac:

```rust
let pairs: Vec<(i32, char)> = [1, 2]
    .into_iter()
    .flat_map(|n| ['a', 'b'].into_iter().map(move |c| (n, c)))
    .collect();

assert_eq!(pairs, [(1, 'a'), (1, 'b'), (2, 'a'), (2, 'b')]);
```

Na isti način se u zadatku [Letter Combinations](problem:0017#red_po_red) svaka dosadašnja reč spaja sa svakim slovom sledećeg tastera.

## Zašto move

Unutrašnji `map` se ne izvršava odmah. On je opis posla koji će `flat_map` uraditi kasnije, kad je promenljiva `n` iz spoljašnje funkcije već nestala. `move` kaže: ponesi svoju kopiju. Bez toga kompajler prijavljuje grešku:

```rust,compile_fail
let pairs: Vec<(i32, char)> = [1, 2]
    .into_iter()
    .flat_map(|n| ['a', 'b'].into_iter().map(|c| (n, c))) // n je pozajmljen
    .collect();
```

Za brojeve i reference kopija ne košta ništa. Kod `String` bi `move` odneo sam tekst, pa se u praksi obično ide kroz `iter()`, gde je promenljiva referenca.

## Nijedan, jedan ili više

Grupa sme da bude i prazna. Takav element prosto nestane:

```rust
let lines = ["3 5", "", "8"];
let numbers: Vec<i32> = lines
    .iter()
    .flat_map(|line| line.split_whitespace())
    .flat_map(|word| word.parse())
    .collect();

assert_eq!(numbers, [3, 5, 8]);
```

Drugi korak radi zato što i `Option` i `Result` mogu da se obiđu: uspeh je grupa od jednog elementa, a neuspeh prazna. Za to postoji i posebna metoda, `filter_map`, čije ime jasnije kaže nameru. Pazi: ovako se neispravni delovi **prećutno** preskaču.

## flatten

Ako su grupe već tu, `flat_map` nije potreban:

```rust
let rows = vec![vec![1, 2], vec![], vec![3]];
let all: Vec<i32> = rows.into_iter().flatten().collect();
assert_eq!(all, [1, 2, 3]);
```

Spljošti se samo jedan nivo. Za niz nizova nizova su potrebna dva poziva.

## Brzina

`flat_map` ne pravi međurezultate: elementi teku jedan po jedan. Ali ukupan broj elemenata mu nije poznat unapred, jer zavisi od grupa. Zato `collect` ne može odmah da zauzme tačno potrebnu memoriju, pa se niz usput povećava. Ako je broj poznat, niz sa [with_capacity](pojam:with-capacity) i obična petlja mogu da budu brži.

## Kada ne koristiti

Kad unutrašnji korak treba da prekine spoljašnji, ili kad posao ima više od dva nivoa, lanac postaje teži za čitanje od običnih petlji. Za nepoznat broj nivoa je prirodnija rekurzija, kao kod [vraćanja unazad](pojam:vracanje-unazad).
