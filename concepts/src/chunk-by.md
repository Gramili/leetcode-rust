---
title: chunk_by
summary: Deli isečak na grupe suseda koji zajedno ispunjavaju uslov.
related: grupisanje-uzastopnih, chunks, windows, isecak, dedup, preskakanje-duplikata, sortiranje, split
docs: slice::chunk_by | https://doc.rust-lang.org/std/primitive.slice.html#method.chunk_by
docs: slice::chunk_by_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.chunk_by_mut
---
## Šta radi

`chunk_by` dobija pitanje za dva susedna elementa: da li su u istoj grupi? Dok je odgovor da, grupa traje. Gde je odgovor ne, tu se seče.

```rust
let items = [1, 1, 1, 2, 2, 1];
let mut runs = items.chunk_by(|a, b| a == b);
assert_eq!(runs.next(), Some(&[1, 1, 1][..]));
assert_eq!(runs.next(), Some(&[2, 2][..]));
assert_eq!(runs.next(), Some(&[1][..]));
assert_eq!(runs.next(), None);
```

```niz
grupe | [1] [1] [1] {2} {2} [1]
```

Svaka grupa je [isečak](pojam:isecak) polaznog niza. Ništa se ne prepisuje i ne traži se memorija. Svi elementi se pojave tačno jednom, istim redom.

## Grupa nikad nije prazna

Zato je `run[0]` unutar petlje uvek bezbedno. Prazan niz daje nula grupa, a ne jednu praznu:

```rust
let empty: [i32; 0] = [];
assert_eq!(empty.chunk_by(|a, b| a == b).count(), 0);
assert_eq!([7].chunk_by(|a, b| a == b).count(), 1);
```

## Vrednost i broj primeraka

Prvi element grupe je njena vrednost, a dužina kaže koliko ih ima. Tako se od sortiranog niza u jednom redu dobije prebrojavanje:

```rust
let mut nums = vec![5, 1, 5, 2, 1, 5];
nums.sort_unstable();

let counted: Vec<(i32, usize)> = nums
    .chunk_by(|a, b| a == b)
    .map(|group| (group[0], group.len()))
    .collect();

assert_eq!(counted, [(1, 2), (2, 1), (5, 3)]);
```

Isti oblik, sa uslovom „grupa duža od jedan“, nalazi ponovljene vrednosti u zadatku [Repeated DNA Sequences](problem:0187#sortiranje).

Čitanje `group[0]` je bezbedno: grupa uvek ima bar jedan element. Za prazan niz grupa nema uopšte, pa se funkcija iz `map` ne poziva nijednom.

U zadatku [Combination Sum II](problem:0040#tabela) se tako jednaki brojevi uvode zajedno. Umesto da se bira **koji** primerak uzeti, bira se **koliko** njih, i ponovljene kombinacije ne mogu ni da nastanu.

## Uslov ne mora da bude jednakost

Sa `<=` se dobijaju delovi koji ne opadaju, a sa razlikom jedan nizovi uzastopnih brojeva:

```rust
let nums = [1, 4, 4, 2, 3, 0];
let rising: Vec<&[i32]> = nums.chunk_by(|a, b| a <= b).collect();
assert_eq!(rising, [&[1, 4, 4][..], &[2, 3], &[0]]);

let days = [3, 4, 5, 9, 10, 12];
let ranges: Vec<(i32, i32)> = days
    .chunk_by(|a, b| a + 1 == *b)
    .map(|run| (run[0], run[run.len() - 1]))
    .collect();
assert_eq!(ranges, [(3, 5), (9, 10), (12, 12)]);
```

Porede se uvek **susedi**, a ne prvi element grupe sa sadašnjim. U grupi `[1, 4, 4]` niko nije pitao za 1 i poslednju četvorku.

## Na delu

U zadatku [Count and Say](problem:0038#rekurzija) je svaki član niza cifara opis grupa prethodnog. Posle `chunk_by` ostaje samo da se svaka grupa ispiše:

```rust
let term = "111221";
let next: String = term
    .as_bytes()
    .chunk_by(|a, b| a == b)
    .map(|run| format!("{}{}", run.len(), char::from(run[0])))
    .collect();
assert_eq!(next, "312211");
```

`chunk_by` je metoda isečka, a ne teksta. Zato prvo ide [as_bytes](pojam:as-bytes), a bajt se nazad pretvara sa `char::from`. Za tekst sa našim slovima bi trebalo prvo napraviti niz znakova: `text.chars().collect::<Vec<_>>()`.

## Slične metode

- [chunks](pojam:chunks) seče na komade unapred zadate dužine, bez obzira na sadržaj.
- [windows](pojam:windows) daje delove koji se preklapaju.
- `split` seče na elementima koji ispunjavaju uslov, i te elemente izbacuje. `chunk_by` seče **između** elemenata.
- [dedup](pojam:dedup) od svake grupe ostavi samo prvi element, i menja sam `Vec`.

```rust
let mut items = vec![1, 1, 1, 2, 2, 1];
let first: Vec<i32> = items.chunk_by(|a, b| a == b).map(|run| run[0]).collect();
items.dedup();
assert_eq!(first, items);
```

## Zamke

- **Ne skuplja jednake iz celog niza.** Jedinice razdvojene dvojkama su u dve grupe. Ako treba po jedna grupa za vrednost, niz prvo sortiraj.
- **Ne postoji na iteratoru.** Potreban je isečak, jer grupa mora da stoji zajedno u memoriji.
- **Novija je metoda.** Postoji od Rusta 1.77. Starije verzije zahtevaju petlju sa dve granice, kao na stranici [Grupisanje uzastopnih](pojam:grupisanje-uzastopnih).

## Složenost

O(n) za ceo prolaz, po jedno pitanje za svaki par suseda. Grupe nastaju tek kad se zatraže, pa rani prekid petlje prekida i traženje.
