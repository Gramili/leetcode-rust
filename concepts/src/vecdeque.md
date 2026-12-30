---
title: VecDeque
summary: Niz kome se brzo dodaje i oduzima sa oba kraja. Uobičajen izbor za red: prvi ušao, prvi izlazi.
related: vec, pretraga-u-sirinu, stek, push-i-pop, klizni-prozor, while-let, kruzni-bafer
docs: std::collections::VecDeque | https://doc.rust-lang.org/std/collections/struct.VecDeque.html
docs: VecDeque::pop_front | https://doc.rust-lang.org/std/collections/struct.VecDeque.html#method.pop_front
---
## Čemu služi

Red (engleski: *queue*) je zbirka iz koje prvo izlazi ono što je prvo ušlo, kao red pred šalterom. [Vec](pojam:vec) za to nije dobar. Dodavanje na kraj je brzo, ali uzimanje sa početka pomera sve ostale za jedno mesto, i to je O(n).

`VecDeque` radi brzo na **oba** kraja. Ime je skraćeno od *vector double-ended queue*, niz sa dva kraja.

```rust
use std::collections::VecDeque;

let mut queue = VecDeque::new();
queue.push_back("Ana");
queue.push_back("Bora");
queue.push_back("Ceca");

assert_eq!(queue.pop_front(), Some("Ana"));
assert_eq!(queue.pop_front(), Some("Bora"));
assert_eq!(queue.len(), 1);
```

## Osnovne metode

| | Početak | Kraj |
|---|---|---|
| Dodaj | `push_front(x)` | `push_back(x)` |
| Skini | `pop_front()` | `pop_back()` |
| Pogledaj | `front()` | `back()` |

Skidanje i gledanje vraćaju `Option`, jer zbirka može da bude prazna. Zato se obrada dok ima elemenata prirodno piše sa [while let](pojam:while-let):

```rust
use std::collections::VecDeque;

// Svaki broj veći od 1 se deli na dva manja, dok ne ostanu jedinice.
let mut queue = VecDeque::from([5]);
let mut ones = 0;
while let Some(x) = queue.pop_front() {
    if x == 1 {
        ones += 1;
    } else {
        queue.push_back(x / 2);
        queue.push_back(x - x / 2);
    }
}
assert_eq!(ones, 5);
```

Ovakva petlja, u kojoj obrada jednog elementa dodaje nove, je srž [pretrage u širinu](pojam:pretraga-u-sirinu). Na delu se vidi u zadatku [Jump Game II](problem:0045#red).

## Kako radi iznutra

Elementi su u jednom komadu memorije, ali početak ne mora da bude na mestu 0. Pamti se gde je prvi element i koliko ih ima. Kad se skine prvi, ništa se ne pomera, samo se početak pomeri za jedan. Kad se dođe do kraja memorije, sledeći element ide na njen početak, gde se u međuvremenu oslobodilo mesto:

```niz
tri u redu               | [A]:prvi B C _ _
skinuti A i B            | _ _ [C]:prvi _ _
dodati D, E i F          | F _ [C]:prvi D E
```

Takav raspored se zove [kružni bafer](pojam:kruzni-bafer). Kad ponestane mesta, zauzme se veći komad i sve se prepiše, kao i kod `Vec`. Zato je dodavanje O(1) u proseku.

## Pristup po mestu

Za razliku od povezane liste, svaki element se čita direktno, u O(1). Mesta se broje od prednjeg kraja, ma gde on bio u memoriji:

```rust
use std::collections::VecDeque;

let mut window: VecDeque<i32> = (1..=4).collect();
window.pop_front();
window.push_back(5);

assert_eq!(window[0], 2);
assert_eq!(window, [2, 3, 4, 5]);
assert_eq!(window.iter().sum::<i32>(), 14);
```

Ovo je koristan oblik za [klizni prozor](pojam:klizni-prozor), kad treba pamtiti poslednjih k elemenata.

## Kada šta izabrati

- **Samo jedan kraj** je potreban, kao kod [steka](pojam:stek): `Vec`. Jednostavniji je i malo brži.
- **Dodaje se na kraj, uzima sa početka:** `VecDeque`.
- **Uzima se uvek najmanji ili najveći**, bez obzira na redosled dolaska: [BinaryHeap](pojam:binaryheap).
- **Sve se doda, pa se tek onda čita redom:** `Vec` i jedan indeks koji se pomera. Pročitani elementi ostaju u memoriji, ali je kod najbrži.

`std` ima i `LinkedList`, ali ona skoro nikad nije bolji izbor: svaki čvor je posebno zauzeta memorija.

## Na šta paziti

- **Nije isečak.** Pošto sadržaj može da bude prelomljen, `VecDeque` ne može da se da funkciji koja traži `&[T]`. Metoda `make_contiguous()` ga složi u jedan komad i vrati isečak, uz pomeranje elemenata.
- **`remove(i)` iz sredine** pomera elemente do bližeg kraja, pa je O(n).
- **Pomešani krajevi.** `push_back` i `pop_back` zajedno daju stek. Program i tada radi, samo drugim redom, pa se greška teško primeti.
