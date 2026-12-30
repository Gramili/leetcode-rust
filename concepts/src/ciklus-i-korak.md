---
title: Cycle and stride
summary: Kad se obrazac ponavlja, položaj se računa ostatkom pri deljenju, a ponavljanja se obilaze skokovima.
related: simulacija, matematika, step-by, golubiji-princip, binarno-podizanje
---
## Ideja

Ako se nešto ponavlja na svakih p koraka, ne mora da se prati korak po korak. Dovoljno je znati dužinu ponavljanja, **period**, i šta se dešava unutar jednog perioda. Iz toga slede dva alata:

- `i % p` kaže gde je korak i unutar svog ciklusa;
- `r, r + p, r + 2p, ...` nabraja sve korake koji su na istom mestu kao r.

```niz
korak | 0 1 2 3 4 5 6 7
ostatak, p = 3 | [0] 1 2 [0] 1 2 [0] 1
```

## Položaj u ciklusu

Koji je dan u nedelji za sto dana? Nije potrebno brojati:

```rust
const DAYS: [&str; 7] = ["pon", "uto", "sre", "čet", "pet", "sub", "ned"];

fn day_after(today: usize, days: usize) -> &'static str {
    DAYS[(today + days) % DAYS.len()]
}

assert_eq!(day_after(2, 100), "pet"); // 100 = 14 · 7 + 2
assert_eq!(day_after(6, 1), "pon");
```

Isto radi i kružni niz: posle poslednjeg mesta dolazi prvo, dakle `(i + 1) % n`. U zadatku [Rotate List](problem:0061#jedan_rez) ostatak svede dve milijarde pomeranja na najviše 499.

## Tamo i nazad

Kretanje koje se odbija između dva kraja takođe ima period. Sa k položaja, tamo se napravi k − 1 korak, i nazad isto toliko. Period je **2k − 2**, a ne 2k, jer se krajevi ne ponavljaju.

```niz
korak | 0 1 2 3 4 5 6 7
red, k = 4 | [0] 1 2 (3) 2 1 [0] 1
```

Iz položaja u ciklusu red se dobija kao manja od dve udaljenosti do vrha:

```rust
fn row_of(i: usize, k: usize) -> usize {
    let cycle = 2 * k - 2;
    let at = i % cycle;
    at.min(cycle - at) // prva polovina ide dole, druga se vraća
}

let rows: Vec<usize> = (0..8).map(|i| row_of(i, 4)).collect();
assert_eq!(rows, [0, 1, 2, 3, 2, 1, 0, 1]);
```

## Skokovi umesto prolaska

Kad su potrebni samo koraci sa istim ostatkom, ne mora se proveravati svaki. Kreni od prvog i skači za period:

```rust
let text = "PAYPALISHIRING";
let first_row: String = text.chars().step_by(6).collect();
assert_eq!(first_row, "PIN"); // indeksi 0, 6 i 12
```

Tako radi izabrano rešenje za [Zigzag Conversion](problem:0006#indeksi): za svaki red se skače pravo na njegova slova, pa se ništa ne pamti. O samoj metodi više piše na stranici [step_by](pojam:step-by).

## Ogroman broj koraka

Period pomaže i kad se traži stanje posle milijardu koraka. Pošto se posle p koraka sve vraća na isto, važno je samo `koraci % p`:

```rust
/// Svetlo menja boju na svaki korak: zeleno, žuto, crveno.
fn light(steps: u64) -> &'static str {
    ["zeleno", "žuto", "crveno"][(steps % 3) as usize]
}

assert_eq!(light(1_000_000_000), "žuto"); // 999.999.999 je deljivo sa 3
```

Ako period nije poznat, simuliraj i pamti viđena stanja. Kad se neko pojavi drugi put, razmak između ta dva pojavljivanja je period. Tako radi izabrano rešenje za [Sentence Screen Fitting](problem:0418#ponavljanje): pamti kojom je rečju svaki red počeo, i posle prvog ponavljanja preskoči sve cele krugove jednim množenjem.

Broj koraka ne mora ni da bude zadat. U zadatku [Count The Repetitions](problem:0466#sledece_slovo) se zna samo **budžet**: koliko slova dugačkog teksta sme da se potroši, a svaka reč troši drugačije. Kad se mesto ponovi, zna se cena celog kruga, pa se deli budžet sa cenom, a ne broj koraka sa periodom. U ostatak staje još nekoliko koraka sa početka kruga.

## Na šta paziti

- **Period nula.** Za k = 1 izraz 2k − 2 je 0. Deljenje nulom prekida program, a tako i `step_by(0)`. Taj slučaj se rešava posebno.
- **Krajevi se broje jednom.** Period 2k umesto 2k − 2 je najčešća greška kod kretanja tamo i nazad.
- **Početni deo koji se ne ponavlja.** Nekad ciklus počne tek posle nekoliko koraka. Tada se oni prvo oduzmu.
- **Negativan broj.** U Rustu je `-1 % 7` jednako -1. Za korak unazad koristi `rem_euclid`:

```rust
assert_eq!((-1_i32).rem_euclid(7), 6); // dan pre ponedeljka je nedelja
```
