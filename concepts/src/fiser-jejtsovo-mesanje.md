---
title: Fisher-Yates shuffle
serbian: Fišer-Jejtsovo mešanje
summary: Slučajan raspored niza u jednom prolazu, tako da je svih n! rasporeda jednako verovatno: na svako mesto redom dolazi slučajan od preostalih.
related: slucajni-brojevi, permutacije, swap-i-reverse, swap-remove, izmena-u-mestu, rezervoarsko-uzorkovanje, faktorijel, sortiranje
---
## Čemu služi

Niz treba **izmešati**: redosled pitanja u testu, pesama u spisku, karata u špilu, redova pre podele na dva dela. Zahtev je da svaki od n! mogućih rasporeda ima istu šansu.

Postupak su 1938. opisali Ronald Fišer i Frenk Jejts, za rad olovkom i tablicom slučajnih brojeva. Oblik za računar, sa zamenom u istom nizu, dao je Ričard Durstenfeld 1964. Zove se i Knutovo mešanje.

## Kako radi

Zamisli cedulje u šeširu. Izvuče se jedna i stavi na prvo mesto, pa od preostalih jedna na drugo, i tako do kraja. Izvučeni i preostali zajedno uvek zauzimaju tačno n mesta, pa oba dela staju u **isti niz**: levo izvučeni, desno preostali.

Za mesto i se izabere slučajan k od i do n − 1, pa se ta dva zamene.

```niz
i = 0, k = 2 | [10]:i 20 (30):k 40
i = 1, k = 3 | {30} [20]:i 10 (40):k
i = 2, k = 2 | {30} {40} (10):i=k 20
kraj | {30} {40} {10} {20}
```

```rust
/// `below(n)` daje slučajan broj od 0 do n - 1.
fn shuffle<T>(items: &mut [T], mut below: impl FnMut(usize) -> usize) {
    let n = items.len();
    for i in 0..n.saturating_sub(1) {
        let k = i + below(n - i);
        items.swap(i, k);
    }
}

let mut nums = [10, 20, 30, 40];
// Zadata bacanja, da bi se video isti primer kao na slici.
let mut throws = [2, 2, 0].into_iter();
shuffle(&mut nums, |_| throws.next().unwrap());
assert_eq!(nums, [30, 40, 10, 20]);
```

Odakle dolazi `below`, i zašto to nije prosto ostatak pri deljenju, piše na stranici [Random numbers](pojam:slucajni-brojevi).

## Zašto je svaki raspored jednako verovatan

Prvo bacanje ima n mogućnosti, drugo n − 1, i tako do dve. Nizova bacanja je zato n · (n − 1) · … · 2, a to je [n!](pojam:faktorijel). Svaki niz bacanja daje drugačiji [raspored](pojam:permutacije), a rasporeda je takođe n!. Dakle svaki raspored izlazi iz **tačno jednog** niza bacanja.

To može i da se proveri, prolaskom kroz sva bacanja:

```rust
use std::collections::HashMap;

/// Broji rasporede preko svih nizova bacanja. `first(i)` je najmanje
/// mesto koje sme da se izabere u koraku i.
fn count(
    nums: &mut Vec<u8>,
    i: usize,
    first: fn(usize) -> usize,
    seen: &mut HashMap<Vec<u8>, u32>,
) {
    if i == nums.len() {
        *seen.entry(nums.clone()).or_default() += 1;
        return;
    }
    for k in first(i)..nums.len() {
        nums.swap(i, k);
        count(nums, i + 1, first, seen);
        nums.swap(i, k);
    }
}

let mut right = HashMap::new();
count(&mut vec![1, 2, 3], 0, |i| i, &mut right);
assert_eq!(right.len(), 6);
assert!(right.values().all(|&times| times == 1));

// Pogrešno: bira se od svih mesta, a ne od preostalih.
let mut wrong = HashMap::new();
count(&mut vec![1, 2, 3], 0, |_| 0, &mut wrong);
assert_eq!(wrong[&vec![1, 2, 3]], 4); // od 27
assert_eq!(wrong[&vec![1, 3, 2]], 5);
```

## Zamka: granice izbora

Tri pravila koja liče, a samo je prvo mešanje:

- **k od i do n − 1:** svaki raspored jednom.
- **k od 0 do n − 1:** ishoda je nⁿ, a to za n veće od 2 nije deljivo sa n!. Neki rasporedi moraju da budu češći. Slika za tri broja je u zadatku [384. Shuffle an Array](problem:0384#zamka).
- **k od i + 1 do n − 1:** nijedan element ne može da ostane na svom mestu. To je Satolov postupak, koji daje samo rasporede od jednog kruga. Koristan je kad niko ne sme da izvuče sebe, ali nije ravnomeran izbor među svim takvim rasporedima.

Nijedna od ovih grešaka se ne vidi gledanjem rezultata: brojevi su pomešani, i nijedan ne nedostaje.

## Samo prvih k

Ako treba k različitih slučajnih elemenata, stane se posle k koraka. Prvih k mesta je tada pošten uzorak, i u slučajnom redosledu. To radi u O(k) kad niz već postoji i sme da se menja.

```rust
let mut items: Vec<u32> = (0..1000).collect();
let mut state = 7u32;
for i in 0..3 {
    // Kratak generator, dovoljan za primer.
    state = state.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
    let k = i + (state >> 8) as usize % (items.len() - i);
    items.swap(i, k);
}
let sample = &items[..3];
assert!(sample[0] != sample[1] && sample[1] != sample[2] && sample[0] != sample[2]);
```

Kad elementi stižu iz toka i ne staju u memoriju, isti posao radi [Reservoir sampling](pojam:rezervoarsko-uzorkovanje).

## Kada nije pravi izbor

- Treba **jedan** slučajan element: dovoljan je jedan slučajan indeks.
- Podaci su u bazi ili na više računara: svakom redu se dodeli slučajan ključ, pa se [uredi](pojam:sortiranje) po njemu. Sporije je, ali ne traži pristup bilo kom mestu.
- Ishod ne sme da se predvidi, na primer kod igre za novac: postupak je isti, ali generator mora da bude za šifrovanje.
