---
title: Queue
serbian: Red
summary: Zbirka u kojoj prvi ušao prvi izlazi. Dodaje se na kraj, skida sa čela, pa je to suprotnost steku.
related: stek, vecdeque, stek-preko-reda, obilazak-po-nivoima, pretraga-u-sirinu, izmena-u-mestu, kruzni-raspored, kruzni-bafer
---
## Šta je red

Red (engleski: *queue*) je zbirka sa dva kraja: na jednom se dodaje, na drugom se skida. Ko prvi uđe, prvi izlazi, pa se red zove FIFO (*first in, first out*). Najbliža slika je šalter: ko je prvi stao u red, prvi se opslužuje, a novi stoje iza.

```niz
push 3 | [3]
push 5 | 3 [5]
pop vraća 3 | [5]
```

Osnovne radnje su tri, i sve traju O(1) u amortizovanom smislu:

| Radnja | U Rustu (`VecDeque`) | Vraća |
|---|---|---|
| Dodaj na kraj | `queue.push_back(x)` | ništa |
| Skini sa čela | `queue.pop_front()` | `Option<T>` |
| Pogledaj čelo | `queue.front()` | `Option<&T>` |

## Zašto ne `Vec`

Dodavanje na kraj niza je brzo, ali skidanje sa početka mora da pomeri sve ostale. Zato se za red koristi [VecDeque](pojam:vecdeque), koji ima bafer sa dva kraja i skida sa čela u O(1). Kad bi se red pravio od običnog `Vec`-a, `remove(0)` bi bio O(n) i ceo program bi polako usporavao.

## Gde se red javlja

- **Obilazak po nivoima** u stablu: čvorovi jednog nivoa čekaju u redu da se obrade, pa idu sledeći (vidi [obilazak po nivoima](pojam:obilazak-po-nivoima)).
- **Pretraga u širinu** u grafu i mreži: najbliža polja se obrađuju prva, a njihovi susedi stanu u red iza njih (vidi [pretraga u širinu](pojam:pretraga-u-sirinu)).
- **Čekanje poslova** u programu: zahtevi se obrađuju redom kojim su stigli.
- **Uzimanje ukrug**: ko dobije svoj korak, a ima još posla, vraća se na kraj reda (vidi [kružni raspored](pojam:kruzni-raspored) i zadatak [Zigzag Iterator](problem:0281#red)).

## Kada red nije pravi izbor

Ako se traži poslednje dodato, a ne prvo, red je pogrešan: to je [stek](pojam:stek). Može i od reda da se napravi, uz premeštanje pri svakom upisu: [stek preko reda](pojam:stek-preko-reda). Ako treba brz pristup bilo kom elementu, red ne pomaže, jer se do sredine ne dolazi bez prolaza kroz sve.

## Zamka

Skidanje sa čela uvek vraća `Option`: red može da bude prazan. Pozivi `pop_front().unwrap()` su ispravni samo ako je prethodno proveren uslov, inače program staje na panici.

## Primer

```rust
use std::collections::VecDeque;

let mut queue = VecDeque::new();
queue.push_back(1);
queue.push_back(2);
queue.push_back(3);
assert_eq!(queue.pop_front(), Some(1)); // prvi ušao, prvi izašao
assert_eq!(queue.front(), Some(&2));
```
