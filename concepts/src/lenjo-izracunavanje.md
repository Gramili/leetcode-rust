---
title: Lazy evaluation
serbian: Lenjo izračunavanje
summary: Vrednost se računa tek kad je neko zatraži, pa se posao za ono što niko ne uzme nikad ne uradi.
related: impl-iterator, peekable, get-or-insert-with, memoizacija, lenjo-brisanje, stek, flat-map, scan
---
## Ideja

Posao može da se uradi čim se dobiju podaci, ili tek kad zatreba rezultat. Prvo je revnosno (engleski *eager*), drugo lenjo (*lazy*) izračunavanje. Rezultat je isti. Razlika je u tome **kada** se radi, i **koliko** se uradi ako program odustane na pola.

Lenjo rešenje na početku samo zapamti odakle se kreće. Svaki zahtev odradi tačno onoliko koliko je potrebno za jedan odgovor, pa stane.

```rust
use std::cell::Cell;

let work = Cell::new(0);
let costly = |x: i32| {
    work.set(work.get() + 1);
    x * x
};

// Revnosno: svih hiljadu, pa tek onda prva tri.
let all: Vec<i32> = (1..=1_000).map(costly).collect();
assert_eq!(all[..3], [1, 4, 9]);
assert_eq!(work.get(), 1_000);

// Lenjo: isti lanac, ali collect traži samo tri.
work.set(0);
let first: Vec<i32> = (1..=1_000).map(costly).take(3).collect();
assert_eq!(first, [1, 4, 9]);
assert_eq!(work.get(), 3);
```

## Kako radi u Rustu

Rust izraze računa odmah: argument funkcije je gotov pre poziva. Lenji su samo oblici koji to izričito jesu.

- **Iteratori.** `map`, `filter` i ostali adapteri vrate strukturu koja opisuje posao. Radi se tek kad neko pozove `next`, a to čine `for`, `collect`, `sum` i slični. O pisanju sopstvenog je stranica [impl Iterator](pojam:impl-iterator).
- **Zatvorene funkcije umesto vrednosti.** `unwrap_or(f())` pozove `f` uvek, a `unwrap_or_else(f)` samo kad vrednosti nema. Isti par čine `or` i `or_else`.
- **Polje koje se popuni prvi put.** [get_or_insert_with](pojam:get-or-insert-with), a za `static` i zajedničke vrednosti `OnceLock` i `LazyLock`.
- **`&&` i `||`.** Desna strana se ne računa kad je leva već odlučila.

```rust
let mut calls = 0;
let mut fallback = || {
    calls += 1;
    7
};
assert_eq!(Some(3).unwrap_or_else(&mut fallback), 3);
assert_eq!(None.unwrap_or_else(&mut fallback), 7);
assert_eq!(calls, 1); // pozvana samo kad je zatrebala
```

## Obilazak koji ume da stane

Kod iteratora nad nizom dovoljno je zapamtiti jedno mesto. Kad se obilazi nešto ugnježdeno, treba zapamtiti mesto **na svakom otvorenom nivou**. To je [stek](pojam:stek) iteratora: na vrhu je najdublji spisak, a ispod njega oni koji čekaju nastavak.

```rust
enum Item {
    Number(i32),
    List(Vec<Item>),
}
use Item::{List, Number};

fn numbers(items: &[Item]) -> impl Iterator<Item = i32> {
    let mut open = vec![items.iter()];
    std::iter::from_fn(move || {
        loop {
            match open.last_mut()?.next() {
                Some(Number(x)) => return Some(*x),
                Some(List(inner)) => open.push(inner.iter()),
                None => drop(open.pop()),
            }
        }
    })
}

let items = [List(vec![Number(1), Number(4)]), List(vec![]), Number(6)];
let mut iterator = numbers(&items);
assert_eq!(iterator.next(), Some(1)); // prazan spisak još nije ni pogledan
assert_eq!(iterator.collect::<Vec<_>>(), [4, 6]);
```

Tako radi [Flatten Nested List Iterator](problem:0341#otvoreni_spiskovi). Prvo rešenje istog zadatka je [revnosno](problem:0341#jedan_niz), pa se na istom ulazu vidi koliko je posla uradilo pre prvog pitanja. Isti izbor postoji i kod [iteratora nad stablom pretrage](problem:0173#zadatak).

## Zašto je tačno

Kasniji račun daje isti rezultat samo ako se u međuvremenu **ulaz nije promenio**, i ako račun nema sporednih posledica, kao što je ispis. U Rustu prvi uslov čuva prevodilac: iterator drži referencu na podatke, i dok on postoji, oni ne mogu da se menjaju.

```rust,compile_fail,E0502
let mut values = vec![1, 2, 3];
let doubled = values.iter().map(|x| x * 2);
values.push(4); // iterator još gleda u values
assert_eq!(doubled.count(), 3);
```

## Kada pomaže

- **Možda se stane ranije:** traži se prvi pogodak, prikazuje se prva strana.
- **Podaci ne staju u memoriju,** ili im se kraj ne zna. Beskonačan niz može da postoji samo lenjo.
- **Podatak često ne zatreba.** Skupo podešavanje se učita tek pri prvoj upotrebi.
- **Više koraka zaredom.** `filter` pa `map` nad iteratorom ne prave međurezultat, nego svaki element jednom prođe kroz oba.

## Kada ne pomaže

- **Kad se sigurno uzme sve.** Tada nema šta da se uštedi, a svaki poziv mora da proveri dokle se stiglo. Prepisivanje u niz u jednoj petlji ume da bude brže; u [poređenju za zadatak 341](problem:0341#poredjenje) to su plitki spiskovi.
- **Kad se isti rezultat traži više puta.** Lenj lanac se svaki put računa ispočetka. Rezultat treba sačuvati, kao kod [memoizacije](pojam:memoizacija).
- **Kad je važno da odgovor stigne brzo.** Posao nije nestao, nego je premešten u trenutak prvog zahteva. Program koji krene odmah, a zastane na prvi klik, nekad je gori od onog koji se malo duže pokreće.

## Zamke

- **Lanac koji niko ne pokrene.** `values.iter().map(|x| println!("{x}"));` ne ispiše ništa. Prevodilac na to upozori, a za sporedne posledice služi petlja `for`.
- **Greška se pojavi kasnije.** Neispravan podatak se otkrije tek kad na njega dođe red, možda daleko od mesta gde je lanac napravljen.
- **Pitanje koje troši.** Lenj izvor na pitanje „ima li još“ odgovara tek kad sledeći element izvadi. On zato mora da se sačuva; to rešavaju [peekable](pojam:peekable) i zadatak [284](problem:0284#na_pitanje).
- **Pogled menja stanje.** Pošto pitanje možda pokreće račun, traži `&mut self`, ili `Cell` i `OnceCell` u strukturi.

## Nije isto što i lenjo brisanje

[Lazy deletion](pojam:lenjo-brisanje) odlaže **čišćenje**: zastareo zapis ostane u strukturi i baci se kad dođe na red. Ovde se odlaže **računanje**. Zajedničko im je da posao čeka trenutak kad postane neizbežan, i nada da taj trenutak možda neće doći.
