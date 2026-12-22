---
title: scan
summary: Kao map, ali nosi stanje kroz prolaz. Daje sve međurezultate, a ne samo poslednji.
related: prefiksni-maksimumi, take-while, enumerate, zip, rev, windows, prefiksni-zbirovi, fold
docs: Iterator::scan | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.scan
---
## Šta radi

`scan` prima početno stanje i funkciju. Za svaki element funkcija dobije stanje, koje sme da menja, i element. Ono što vrati ide dalje kao sledeći element.

```rust
let numbers = [3, 1, 4, 1, 5];
let running: Vec<i32> = numbers
    .iter()
    .scan(0, |sum, &x| {
        *sum += x;
        Some(*sum)
    })
    .collect();

assert_eq!(running, [3, 4, 8, 9, 14]);
```

Stanje stiže kao promenljiva referenca, i zato se piše `*sum`. Rezultat je umotan u `Some` iz razloga koji je opisan malo niže.

## Razlika prema fold i map

| | Pamti nešto između koraka | Šta daje |
|---|---|---|
| `map` | ne | po jedan rezultat za svaki element |
| `fold` | da | samo poslednje stanje |
| `scan` | da | rezultat posle **svakog** koraka |

Ako je potreban samo konačan zbir ili maksimum, `fold`, `sum` i `max` su kraći. `scan` ima smisla kad su potrebne sve vrednosti usput:

```rust
let numbers = [3, 1, 4, 1, 5];
let last = numbers.iter().fold(0, |sum, &x| sum + x);
assert_eq!(last, 14);
```

## Najveći do sada

Tako se u jednom izrazu prave [prefiksni maksimumi](pojam:prefiksni-maksimumi):

```rust
let height = [0, 3, 1, 0, 2, 4, 1];
let left: Vec<i32> = height
    .iter()
    .scan(0, |top, &h| {
        *top = (*top).max(h);
        Some(*top)
    })
    .collect();

assert_eq!(left, [0, 3, 3, 3, 3, 4, 4]);
```

Ovo je prvi korak jednog od rešenja za [Trapping Rain Water](problem:0042#maksimumi). Zagrade u `(*top).max(h)` su potrebne jer tačka ima prednost nad zvezdicom.

## None prekida prolaz

Funkcija vraća `Option`. Kad vrati `None`, iterator je završen, i ostali elementi se ne obrađuju. Tako se može stati čim stanje pređe neku granicu:

```rust
let prices = [4, 3, 5, 2, 1];
let affordable: Vec<i32> = prices
    .iter()
    .scan(12, |money, &price| {
        *money -= price;
        (*money >= 0).then_some(price)
    })
    .collect();

// 4 + 3 + 5 = 12, a za sledeći nema više novca.
assert_eq!(affordable, [4, 3, 5]);
```

[take_while](pojam:take-while) radi slično, ali odluku donosi samo na osnovu elementa, bez stanja.

## Stanje sme da bude bilo šta

Može da bude i par. Ovde se pamte dva poslednja člana niza:

```rust
let fibonacci: Vec<u32> = (0..8)
    .scan((0, 1), |state, _| {
        let (a, b) = *state;
        *state = (b, a + b);
        Some(a)
    })
    .collect();

assert_eq!(fibonacci, [0, 1, 1, 2, 3, 5, 8, 13]);
```

## Na šta paziti

- **`scan` je lenj.** Kao i ostali iteratori, ne radi ništa dok neko ne zatraži elemente, na primer `collect` ili petlja.
- **Ne može unazad.** Rezultat nema `rev()`, jer stanje postoji samo u jednom smeru. Može se obrnuti ulaz, `numbers.iter().rev().scan(…)`, ali tada i rezultat izlazi od kraja.
- **Početna vrednost je stanje, a ne prvi rezultat.** Ona se u izlazu ne pojavljuje. Za prefiksne zbirove koji počinju nulom nulu treba posebno dodati.
- **Obična petlja je često čitljivija.** Kad se u istom prolazu računa još nešto, `for` sa promenljivom je bolji izbor.
