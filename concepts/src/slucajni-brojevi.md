---
title: Random numbers
serbian: Slučajni brojevi
summary: Kako se bez spoljnog paketa dobija slučajan broj od 0 do n − 1, zašto ostatak pri deljenju nije pošten i kako se to proverava.
related: uzorkovanje-odbacivanjem, fiser-jejtsovo-mesanje, rezervoarsko-uzorkovanje, matematika, modularna-aritmetika, xor, pomeranje-bitova, wrapping-add, hashset, swap-remove
---
## Čemu služe

Neki zadaci traže da rezultat bude slučajan: izvuci člana skupa, [promešaj niz](pojam:fiser-jejtsovo-mesanje), [uzmi uzorak iz toka](pojam:rezervoarsko-uzorkovanje). Drugi slučajnost koriste kao pomoć, na primer da nijedan ulaz ne bi stalno bio najgori za [izbor k-tog elementa](pojam:izbor-k-tog-elementa).

U oba slučaja se traži isto: broj od 0 do n − 1, tako da **svaki ima istu šansu**.

## Generator

Računar slučajnost uglavnom računa. Generator ima stanje, jedan ili nekoliko brojeva. Svaki poziv promeni stanje i iz njega izračuna sledeći broj. Niz je potpuno određen početnim stanjem, a zove se **seme**. Isto seme daje isti niz.

SplitMix64 je jedan od najkraćih dobrih: stanje raste za stalan korak, a zatim se dobijeni broj tri puta promeša [pomeranjem](pojam:pomeranje-bitova), [XOR-om](pojam:xor) i množenjem.

```rust
fn next(state: &mut u64) -> u64 {
    *state = state.wrapping_add(0x9E37_79B9_7F4A_7C15);
    let mut z = *state;
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

let (mut a, mut b) = (7, 7);
let first: Vec<u64> = (0..5).map(|_| next(&mut a)).collect();
let second: Vec<u64> = (0..5).map(|_| next(&mut b)).collect();
assert_eq!(first, second); // isto seme, isti niz

let mut other = 8;
assert_ne!(first[0], next(&mut other));
```

Prelivanje je ovde deo postupka, pa se piše [wrapping_add](pojam:wrapping-add) i `wrapping_mul`. Obično sabiranje bi u debug izdanju prekinulo program.

## Od 64 bita do broja manjeg od n

Prva pomisao je `next() % n`. To nije pošteno kad n ne deli broj svih mogućih vrednosti. Najlakše se vidi na malom generatoru, koji daje samo 0 do 7, i na n = 3:

```niz
broj  | 0 1 2 3 4 5 6 7
% 3   | (0) [1] 2 (0) [1] 2 (0) [1]
```

Nula i jedinica se dobiju iz po tri broja, a dvojka iz dva. Pošteno se dobija kad se višak [**odbaci**](pojam:uzorkovanje-odbacivanjem): ako padne 6 ili 7, baca se ponovo, i svakom ostatku ostanu po dva broja.

```rust
let count = |values: &[u32]| {
    let mut times = [0; 3];
    for v in values {
        times[(v % 3) as usize] += 1;
    }
    times
};
let all: Vec<u32> = (0..8).collect();
assert_eq!(count(&all), [3, 3, 2]);
assert_eq!(count(&all[..6]), [2, 2, 2]); // bez 6 i 7
```

Lemirov postupak radi isto, ali skoro uvek bez deljenja. Slučajan broj se pomnoži sa n, i gornja polovina proizvoda je odgovor. Donja polovina kaže da li je broj iz viška. Ovako izgleda sa generatorom od 8 bita, gde se mogu proći **svi** ishodi:

```rust
fn scaled(random: u8, n: u8) -> Option<u8> {
    let wide = random as u16 * n as u16;
    let low = wide as u8;
    // 256 mod n: toliko vrednosti je višak
    let extra = (256 % n as u16) as u8;
    (low >= extra).then_some((wide >> 8) as u8)
}

for n in 1..=255u8 {
    let mut times = vec![0; n as usize];
    for random in 0..=255 {
        if let Some(value) = scaled(random, n) {
            times[value as usize] += 1;
        }
    }
    // svaki rezultat dolazi iz jednako mnogo ulaza
    assert!(times.iter().all(|&t| t == 256 / n as i32));
}
```

U punom obliku, sa 64 bita, ta funkcija se zove `below` u zadatku [380. Insert Delete GetRandom O(1)](problem:0380#niz_i_mapa) i na stranici [Reservoir sampling](celina:algorithms/reservoir_sampling).

## Seme bez spoljnog paketa

Standardna biblioteka nema generator, ali [HashMap](pojam:hashmap) mora da ima slučajne ključeve, da niko ne bi mogao da namesti sudare. Njih može da uzme i program:

```rust
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

let seed: u64 = RandomState::new().hash_one(0);
let again: u64 = RandomState::new().hash_one(0);
assert_ne!(seed, again); // svaki RandomState ima druge ključeve
```

Za testove i animacije seme treba da bude **zadato**. Inače greška koja se jednom pojavi ne može da se ponovi. Zato struktura obično ima dva načina pravljenja: `new()` sa semenom iz sistema i `with_seed(seed)`.

## Kako se proverava da je izbor pošten

Test koji gleda samo da li je rezultat dozvoljen ne vidi pristrasnost. Dve provere pomažu:

- **Nabrajanje.** Kad ishoda ima malo, prođu se svi i prebroji se koliko puta izađe koji rezultat, kao gore.
- **Hi-kvadrat.** Izvuče se mnogo puta, i za svaki ishod se sabere `(dobijeno − očekivano)² / očekivano`. Mali zbir znači da se odstupanja mogu objasniti slučajem.

Česta greška nije u generatoru nego u upotrebi: broj je ravnomeran, ali više brojeva vodi do istog člana. Kako rupa u nizu udvostruči šansu susedu, vidi se na slici u zadatku [380](problem:0380#ista_sansa).

## Kada ne koristiti

Ovakav generator nije za lozinke, ključeve i oznake sesija. Ko vidi nekoliko brojeva, može da izračuna stanje i sve sledeće. Za to služe generatori operativnog sistema, u Rustu preko paketa kao što je `getrandom`.
