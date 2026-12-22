---
title: Lazy deletion
serbian: Lenjo brisanje
summary: Zastareo zapis se ne briše odmah iz sredine, nego se prepozna i baci tek kad dođe na red.
related: vecdeque, binaryheap, dajkstrin-algoritam, lru-kes, hashmap, retain
---
## Ideja

Neke strukture brzo rade samo na krajevima: [red](pojam:vecdeque) skida sa početka, [hip](pojam:binaryheap) daje najmanji element. Brisanje iz sredine im je skupo ili ga uopšte nemaju. A ponekad zapis u njima zastari: vrednost se promenila, ključ je izbačen, put je pronađen kraći.

Lenjo brisanje kaže: ne traži zapis da ga obrišeš. Ostavi ga, a uz njega dodaj nov. Kad stari zapis jednom dođe na red, prepoznaj da je zastareo i samo ga baci.

Za prepoznavanje treba nešto što se može proveriti brzo: oznaka vremena, verzija, ili trenutna najbolja vrednost u mapi. Zapis važi samo ako se slaže sa njom.

## Primer: red korišćenja u LRU kešu

Svako korišćenje ključa dobija novu oznaku i dopisuje (ključ, oznaka) na kraj reda. Mapa zna poslednju oznaku svakog ključa. Najdavnije korišćen ključ je prvi zapis sa početka reda koji se slaže sa mapom:

```rust
use std::collections::{HashMap, VecDeque};

let mut last: HashMap<char, u32> = HashMap::new();
let mut uses: VecDeque<(char, u32)> = VecDeque::new();
for (t, k) in ['a', 'b', 'a', 'c', 'b'].into_iter().enumerate() {
    last.insert(k, t as u32);
    uses.push_back((k, t as u32));
}
// Najdavniji važeći: zapisi (a, 0) i (b, 1) su zastareli i bacaju se.
let oldest = loop {
    let (k, t) = uses.pop_front().unwrap();
    if last[&k] == t {
        break k;
    }
};
assert_eq!(oldest, 'a'); // a je poslednji put korišćen u trenutku 2
```

```niz
uses | ~a:t0 ~b:t1 (a):t2 c:t3 b:t4
```

## Primer: Dajkstrin algoritam

Kad se nađe kraći put do čvora, [BinaryHeap](pojam:binaryheap) nema način da smanji postojeći zapis. Zato se doda nov zapis sa manjim rastojanjem, a stari ostane. Kad se stari jednom izvadi, rastojanje u njemu je veće od zapamćenog najboljeg, i preskače se. To je najčešći oblik [Dajkstrinog algoritma](pojam:dajkstrin-algoritam) u praksi.

## Primer: zgrade koje su prošle

U zadatku [The Skyline Problem](problem:0218#gomila) hip drži zgrade po visini, a potrebna je najviša od onih koje još traju. Završena zgrada ispod vrha ne utiče ni na šta, pa ostaje. Baci se tek kad dođe na vrh. Ovde oznaka nije potrebna: da li je zapis zastareo vidi se iz njega samog, po desnoj ivici.

Isto radi i [gomila nad kliznim prozorom](problem:0239#gomila): uz vrednost stoji njeno mesto, pa se iz samog zapisa vidi da li je još u prozoru. Tamo se vidi i cena lenjosti. Kad brojevi rastu, zastareo nikad ne stigne na vrh, i u gomili ostanu svi.

## Zašto je brzo

Svaki zapis se doda jednom i skine najviše jednom. Ukupan posao je zato srazmeran broju dodavanja, iako jedno skidanje ume da baci mnogo zastarelih zapisa odjednom. Po operaciji je to O(1) u proseku (amortizovano).

## Kada ne pomaže

- **Kad zastarelih zapisa ima mnogo više nego važećih.** Struktura tada raste bez granice. Rešenje je povremeno čišćenje: kad naraste preko, recimo, dvostruke veličine važećih, [retain](pojam:retain) ostavi samo važeće. Čišćenje košta O(n), ali je sledeće tek posle bar n novih zapisa, pa prosek ostaje O(1).
- **Kad se meri najgori trenutak, a ne prosek.** Jedna operacija koja pokrene čišćenje traje dugo. U igri ili zvuku to je primetan trzaj.
- **Kad se zastareo zapis ne može brzo prepoznati.** Bez oznake ili mape za poređenje nema ni ove tehnike.

## Zamke

- Provera mora da bude i za ključ koji više ne postoji. `map[&k]` bi tada prekinuo program; `map.get(&k)` vraća `None`.
- Oznake moraju biti jedinstvene. Ako se dve oznake ponove, star zapis može da izgleda kao važeći.

Na delu: [LRU Cache](problem:0146#vecdeque).
