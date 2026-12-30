---
title: Two heaps
serbian: Dva hipa
summary: Podaci podeljeni na manju i veću polovinu, svaka u svom hipu, sa vrhovima okrenutim ka granici. Zna se šta je na granici, a ostatak ostaje neuređen.
related: binaryheap, medijana, reverse, izbor-k-tog-elementa, lenjo-brisanje, mem-replace, dva-steka, btreeset, pohlepni-izbor
---
## Problem

Brojevi stižu jedan po jedan, a u svakom trenutku treba znati koji je **u sredini**. Jedan [hip](pojam:binaryheap) to ne ume: on zna samo najveći, a sredina je zatrpana negde ispod njega. Uređen niz ume, ali za svaki nov broj pomera sve iza njega.

Potrebno je nešto između: dovoljno reda da se vidi sredina, a ne više od toga.

## Raspored

Brojevi se podele na dve grupe, tako da nijedan iz manje nije veći od nekog iz veće. Svaka grupa ide u svoj hip, a hipovi su okrenuti jedan ka drugom:

- manja polovina, `low`, ima na vrhu **najveći** svoj broj;
- veća polovina, `high`, ima na vrhu **najmanji** svoj broj.

```niz
svi, uređeni | 35 50 [80]:low (240):high 620 910
low, kako stoji u nizu | [80]:vrh 50 35
high, kako stoji u nizu | (240):vrh 620 910
```

Dva vrha su dva broja uz samu granicu. Sve ispod njih je samo delimično uređeno, i zato je jeftino.

## Dva pravila

1. **Red:** vrh `low` nije veći od vrha `high`.
2. **Veličina:** `low` ima isto brojeva kao `high`, ili jedan više.

Iz njih odmah sledi [medijana](pojam:medijana): ako je `low` veći, to je njegov vrh. Ako su jednaki, to je prosek dva vrha. Kome odgovara da veći bude `high`, može i tako, samo pravilo mora da bude jedno i stalno.

## Dodavanje

Pravilo o veličini kaže koja polovina sada raste. Pravilo o redu kaže koji broj u nju sme da uđe: onaj na strani granice koja joj pripada. Dovoljno je pogledati **vrh suprotne** polovine.

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;
use std::mem;

#[derive(Default)]
struct Halves {
    low: BinaryHeap<i32>,
    high: BinaryHeap<Reverse<i32>>,
}

impl Halves {
    fn add(&mut self, x: i32) {
        if self.low.len() == self.high.len() {
            // Raste low: ulazi manji od x i vrha high.
            let moved = match self.high.peek_mut() {
                Some(mut top) if x > top.0 => mem::replace(&mut top.0, x),
                _ => x,
            };
            self.low.push(moved);
        } else {
            // Raste high: ulazi veći od x i vrha low.
            let moved = match self.low.peek_mut() {
                Some(mut top) if x < *top => mem::replace(&mut *top, x),
                _ => x,
            };
            self.high.push(Reverse(moved));
        }
    }

    /// Donja i gornja sredina; iste su kad je brojeva neparno.
    fn middle(&self) -> Option<(i32, i32)> {
        let low = *self.low.peek()?;
        match self.high.peek() {
            Some(&Reverse(high)) if self.low.len() == self.high.len() => {
                Some((low, high))
            }
            _ => Some((low, low)),
        }
    }
}

let mut halves = Halves::default();
assert_eq!(halves.middle(), None);
for x in [620, 35, 80, 240, 910] {
    halves.add(x);
}
assert_eq!(halves.middle(), Some((240, 240)));
halves.add(50);
assert_eq!(halves.middle(), Some((80, 240)));
```

Korak po korak, sa oba hipa nacrtana kao stabla, je u zadatku [Find Median from Data Stream](problem:0295#dva_hipa).

## Zašto je tačno

Neka oba pravila važe, i neka raste `low`. Od svih brojeva u `high` i novog, granicu sme da pređe samo **najmanji**, inače bi u `high` ostao broj manji od nekog u `low`. Najmanji u `high` je na vrhu, pa je kandidat ili on ili novi. Jedno poređenje to razreši.

Zato preko granice po dodavanju prelazi **najviše jedan** broj. Ostali ni ne saznaju da se nešto promenilo.

## Oblik koji se češće viđa

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn add(low: &mut BinaryHeap<i32>, high: &mut BinaryHeap<Reverse<i32>>, x: i32) {
    low.push(x);
    let top = low.pop().unwrap(); // najveći iz low sigurno sme u high
    high.push(Reverse(top));
    if high.len() > low.len() {
        let Reverse(back) = high.pop().unwrap();
        low.push(back);
    }
}

let (mut low, mut high) = (BinaryHeap::new(), BinaryHeap::new());
for x in [5, 1, 4] {
    add(&mut low, &mut high, x);
}
assert_eq!(low.peek(), Some(&4));
```

Nema nijednog poređenja, i teško je pogrešiti: broj prosto prođe kroz oba hipa. Cena je tri do pet izmena hipa umesto najviše dve.

## Koliko košta

| Radnja | Vreme |
|---|---|
| dodavanje | O(log n) |
| pogled na granicu | O(1) |
| memorija | O(n), svaki broj je u tačno jednom hipu |

## Ne mora da bude polovina

Granica može da stoji bilo gde. Ako `low` drži 90 % brojeva, na granici je p90. Menja se samo pravilo o veličini. Jedan par hipova prati jednu granicu, pa za tri percentila treba više od dva hipa, ili drugačija struktura.

Isti raspored se javlja i kad dve strane nisu polovine istog spiska. Na primer, poslovi koji još nisu dostupni čekaju u hipu po ceni, a oni koji su postali dostupni prelaze u hip po dobiti. I tu elementi prelaze jednu granicu, a zanimljivi su samo vrhovi.

## Kada ne pomaže

- **Jedno pitanje, na kraju.** Tada je dovoljno skupiti sve i pozvati [select_nth_unstable](pojam:izbor-k-tog-elementa), što je linearno.
- **Treba bilo koji percentil, unapred nepoznat.** Hip ne zna šta je ispod vrha. Bolji je uređen niz, ili brojanje po vrednosti.
- **Brojevi se i brišu.** Hip ne ume da nađe broj u sredini. Može [lenjo brisanje](pojam:lenjo-brisanje), ali se tada veličine polovina moraju brojati posebno, samo za važeće. Često je jednostavniji par uređenih skupova ([BTreeSet](pojam:btreeset)). Oba načina, i njihovo merenje, su u zadatku [Sliding Window Median](problem:0480#dva_hipa).
- **Tok bez kraja.** Oba hipa rastu sa brojem podataka. Za stalno praćenje servera se koristi brojanje po opsezima, koje ima stalnu veličinu.

## Zamke

- **Poređenje sa vrhom sopstvene polovine** nije dovoljno. Kad raste `low`, merodavan je vrh `high`.
- **Zaboravljen [Reverse](pojam:reverse).** Tada `high` na vrhu ima najveći broj, onaj najdalji od granice.
- **Popravljanje samo veličine.** Prebacivanje vrha iz veće u manju grupu čuva red. Ubacivanje novog broja u manju grupu, samo zato što je manja, ne čuva.
