---
title: BinaryHeap
summary: Prioritetni red iz standardne biblioteke: najveći element je uvek na vrhu, a ostali su samo delimično uređeni.
related: reverse, sortiranje, vec, ordering, spajanje-sortiranih-nizova, izbor-k-tog-elementa, dajkstrin-algoritam, dva-hipa
docs: std::collections::BinaryHeap | https://doc.rust-lang.org/std/collections/struct.BinaryHeap.html
docs: Modul binary_heap, sa primerom | https://doc.rust-lang.org/std/collections/binary_heap/index.html
---
## Šta je

Hip je struktura koja odgovara na jedno pitanje: **koji je sada najveći?** Elementi smeju stalno da ulaze i izlaze, a odgovor je uvek spreman.

```rust
use std::collections::BinaryHeap;

let mut heap = BinaryHeap::from([3, 8, 5]);
assert_eq!(heap.peek(), Some(&8)); // samo pogledaj

heap.push(9);
assert_eq!(heap.pop(), Some(9)); // skini najveći
assert_eq!(heap.pop(), Some(8));
assert_eq!(heap.len(), 2);
```

Zove se i **prioritetni red**: izlazi se po važnosti, a ne po redu dolaska. Reč „hip“ ima i drugo značenje, deo memorije iz kog `Box` i `Vec` uzimaju prostor. Ta dva pojma nemaju veze jedan sa drugim.

## Koliko šta košta

| Operacija | Vreme |
|---|---|
| `peek`, pogled na vrh | O(1) |
| `push` | O(log n) u najgorem, a u proseku O(1) |
| `pop` | O(log n) |
| `BinaryHeap::from(vec)` | O(n) |
| `into_sorted_vec` | O(n log n) |
| pretraga proizvoljnog elementa | O(n) |

Sortiran niz ima najveći na kraju, ali ubacivanje u njega košta O(n). Nesortiran prima nove u O(1), ali se najveći traži u O(n). Hip je između, i zato je dobar kad se ubacivanje i vađenje **smenjuju**.

## Kako radi iznutra

Elementi se zamišljaju kao stablo u kom nijedan nije manji od onih ispod sebe. Levi i desni sused se ne porede. To je mnogo slabije od sortiranja, i zato je jeftinije.

Stablo se ne pravi od čvorova, nego stoji u običnom nizu. Ispod elementa na mestu i su oni na mestima 2i + 1 i 2i + 2:

```niz
stablo u nizu | [9]:0 (7):1 (8):2 3:3 5:4 6:5
```

Ispod 9 su 7 i 8, ispod 7 su 3 i 5, a ispod 8 je 6.

**Dodavanje.** Nov element ide na kraj niza, pa se penje: dok je veći od onog iznad sebe, zamene mesta.

**Skidanje.** Vrh odlazi, na njegovo mesto dolazi poslednji element, pa tone: menja se sa većim od dva ispod sebe.

U oba slučaja se ide samo jednom granom, a visina stabla je log n.

```rust
/// Da li niz ispunjava pravilo hipa: niko nije veći od onog iznad sebe.
fn is_heap(v: &[i32]) -> bool {
    (1..v.len()).all(|i| v[(i - 1) / 2] >= v[i])
}

assert!(is_heap(&[9, 7, 8, 3, 5, 6]));
assert!(!is_heap(&[9, 7, 8, 3, 5, 10]));
```

## Najmanji na vrhu

Rustov hip na vrhu drži najveći. Kad treba najmanji, elementi se umotaju u [Reverse](pojam:reverse), koji obrće poređenje:

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

let mut heap = BinaryHeap::new();
for x in [5, 2, 9] {
    heap.push(Reverse(x));
}
assert_eq!(heap.pop(), Some(Reverse(2)));
```

Za razliku od njega, hip u Javi i u Pajtonu na vrhu drži najmanji. Pri prevođenju rešenja iz tih jezika to je prva stvar na koju treba paziti.

Isti oblik, najmanji na vrhu, koristi i [Huffman coding](celina:algorithms/huffman): stalno se vade dva najređa znaka, a njihov zbir se vraća u gomilu.

Sam blok na heap-u i put broja kroz njega: [BinaryHeap in memory](celina:memory/binary_heap_layout).

## Uz vrednost ide i podatak

Retko je dovoljno znati samo broj. Obično treba znati i **čiji** je. U hip se tada stavlja torka, a ona se poredi redom: prvo prvi član, pa kod jednakih drugi.

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

// (vrednost, redni broj izvora)
let mut heap = BinaryHeap::from([
    Reverse((4, 0)),
    Reverse((1, 2)),
    Reverse((1, 1)),
]);

let Reverse((value, source)) = heap.pop().unwrap();
assert_eq!((value, source), (1, 1)); // od jednakih, manji redni broj
```

Tako radi [spajanje k lista](problem:0023#hip): u hipu je po jedan par za svaku listu, a čvorovi ostaju gde jesu.

## Sopstveni redosled

Tip koji ide u hip mora da ima `Ord`. Za strukturu se često može izvesti, `#[derive(PartialEq, Eq, PartialOrd, Ord)]`, i tada se polja porede redom kojim su napisana. Ako treba drugačije, piše se ručno:

```rust
use std::cmp::Ordering;
use std::collections::BinaryHeap;

#[derive(Debug, PartialEq, Eq)]
struct Task {
    name: &'static str,
    priority: u32,
}

impl Ord for Task {
    fn cmp(&self, other: &Self) -> Ordering {
        // Ime je na kraju, da bi cmp i == uvek davali isti odgovor.
        self.priority
            .cmp(&other.priority)
            .then_with(|| self.name.cmp(other.name))
    }
}

impl PartialOrd for Task {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

let mut heap = BinaryHeap::from([
    Task { name: "pranje", priority: 1 },
    Task { name: "rok", priority: 9 },
]);
assert_eq!(heap.pop().unwrap().name, "rok");
```

## Samo k najvećih

Za k najvećih od n elemenata nije potrebno sortirati sve. Čuva se hip od najviše k elemenata, sa **najmanjim** na vrhu. Kad ih bude previše, vrh ispada:

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn largest(numbers: &[i32], k: usize) -> Vec<i32> {
    let mut heap = BinaryHeap::new();
    for &x in numbers {
        heap.push(Reverse(x));
        if heap.len() > k {
            heap.pop(); // najmanji od k + 1 sigurno nije među k najvećih
        }
    }
    heap.into_sorted_vec().into_iter().map(|Reverse(x)| x).collect()
}

assert_eq!(largest(&[4, 9, 1, 7, 8], 3), [9, 8, 7]);
```

Vreme je O(n log k), a memorija O(k), pa radi i kad elementi stižu jedan po jedan i ne mogu svi da se zapamte. Kad su svi već u nizu, brži je [izbor k-tog elementa](pojam:izbor-k-tog-elementa).

## Sredina, a ne vrh

Jedan hip ne zna šta je u sredini. Dva znaju, kad se podaci podele na manju i veću polovinu, a vrhovi okrenu jedan ka drugom: [Two heaps](pojam:dva-hipa).

## Promena vrha u mestu

`pop` pa `push` uređuju hip dvaput. Ako se vrh samo zamenjuje drugim, dovoljan je `peek_mut`. Hip se popravi sam, kad referenca prestane da važi:

```rust
use std::collections::BinaryHeap;

let mut heap = BinaryHeap::from([3, 8, 5]);
if let Some(mut top) = heap.peek_mut() {
    *top = 1; // 8 postaje 1
}
assert_eq!(heap.into_sorted_vec(), [1, 3, 5]);
```

## Na šta paziti

- **Prolazak nije uređen.** `iter()` i `into_vec()` daju elemente redom kojim stoje u nizu. Za uređene služi `into_sorted_vec()`, ili `pop` u petlji.
- **Menjanje elementa iznutra.** Ako se poredak elementa promeni mimo hipa, na primer preko `Cell`, hip to ne zna i počinje da vraća pogrešne odgovore.
- **Decimalni brojevi.** `f64` nema `Ord` zbog vrednosti `NaN`, pa ne može direktno u hip. Vidi [Ordering](pojam:ordering).
- **Nema uklanjanja po vrednosti.** Umesto toga se zastareo element ostavi, a preskoči kad dođe na vrh. Tako se obično piše Dijkstrin algoritam.
- **Kad sve stiže odjednom, a treba ceo redosled,** jednostavnije je i brže obično [sortiranje](pojam:sortiranje).

U zadatku [Minimum Path Sum](problem:0064#dajkstra) hip daje polje do kog je najjeftinije stići, što je srce [Dajkstrinog algoritma](pojam:dajkstrin-algoritam).
