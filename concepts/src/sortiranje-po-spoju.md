---
title: Sorting by concatenation
serbian: Sortiranje po spoju
summary: Delovi se ređaju po tome da li je spoj „ab“ veći od spoja „ba“. Isti poredak daje i ključ po elementu: cifre ponovljene bez kraja.
related: sortiranje, sort-by, leksikografski-poredak, reverse, sort-unstable-by-key, pohlepni-izbor
---
## Ideja

Dati su komadi teksta ili brojevi, i treba ih nadovezati tako da ceo zapis bude najveći (ili najmanji). Redosled po veličini ne valja, jer je 34 veće od 9, a zapis treba da počne devetkom. Ni azbučni ne valja uvek: po njemu je 30 ispred 3, a 330 je veće od 303.

Pravilo koje radi poredi **spojeve**: a ide pre b ako je ab veće od ba.

```niz
9 pa 34, prema 34 pa 9 | {9} {3} {4} _ (3) (4) (9)
3 pa 30, prema 30 pa 3 | {3} {3} {0} _ (3) (0) (3)
```

```rust
fn largest(numbers: &[u32]) -> String {
    let mut words: Vec<String> = numbers.iter().map(u32::to_string).collect();
    // b pa a: obrnuto poređenje, da veći spoj bude ranije
    words.sort_by(|a, b| format!("{b}{a}").cmp(&format!("{a}{b}")));
    words.concat()
}

assert_eq!(largest(&[3, 30, 34, 9]), "934330");
assert_eq!(largest(&[10, 2]), "210");
```

## Zašto je rezultat najveći

Uzmi najveći mogući zapis i pogledaj bilo koja dva suseda u njemu, b pa a. Kad oni zamene mesta, sve levo i sve desno od njih ostaje isto, a dužina para je ista. Ako je ab veće od ba, ceo zapis je porastao. To je nemoguće, jer je već bio najveći. U njemu dakle nema nijednog naopakog para suseda, a to je isto što i sortiran po ovom pravilu.

Ovakvo rezonovanje, „zameni dva suseda i vidi da li je bolje“, dokazuje i mnoge druge [pohlepne izbore](pojam:pohlepni-izbor), na primer redosled poslova sa najmanjim ukupnim čekanjem.

## Da li po tom pravilu sme da se sortira

Sortiranje ne poredi svaka dva elementa. Iz „a pre b“ i „b pre c“ zaključuje „a pre c“. Pravilo koje gleda samo parove to ne mora da ispunjava; papir, kamen i makaze ga ne ispunjavaju. Zato ga treba dokazati.

Neka a ima p cifara, a b ima q. Tada je:

- ab = a · 10^q + b, a ba = b · 10^p + a;
- ab je veće od ba kad je a · (10^q − 1) veće od b · (10^p − 1);
- to je isto što i a / (10^p − 1) veće od b / (10^q − 1).

U poslednjem redu je levo broj koji zavisi **samo od a**, a desno isti takav samo od b. Poređenje spojeva je dakle prerušeno poređenje dva obična broja, a za njih „veće od“ uvek može da se nastavi. Kruga ne može da bude.

## Ključ po elementu

Iz istog računa sledi i više od dokaza. Razlomak a / (10^p − 1) je beskonačni decimalni zapis u kome se cifre broja a ponavljaju: 34/99 = 0,343434... Umesto da se porede parovi, svakom elementu može da se dodeli ključ:

```niz
ključ za 9  | {9} 9 9 9 9 9
ključ za 34 | 3 {4} 3 4 3 4
ključ za 3  | 3 {3} 3 3 3 3
ključ za 30 | 3 {0} 3 0 3 0
```

Kratkom broju za poređenje nedostaju cifre, i ovo su baš one koje treba zamisliti.

```rust
use std::cmp::Reverse;

/// Prvih 18 cifara od xxx...; dovoljno za brojeve do 10 cifara.
fn key(x: u64) -> u64 {
    let nines = 10_u128.pow(x.checked_ilog10().unwrap_or(0) + 1) - 1;
    (u128::from(x) * 10_u128.pow(18) / nines) as u64
}

assert_eq!(key(34), 343_434_343_434_343_434);
assert!(key(3) > key(30));

let mut numbers = vec![3, 30, 34, 9];
numbers.sort_by_cached_key(|&x| Reverse(key(x)));
assert_eq!(numbers, [9, 34, 3, 30]);
```

Koliko cifara je dovoljno? Ako se dva ponavljajuća zapisa, jedan na p a drugi na q cifara, slažu na prvih p + q − 1 mesta, slažu se zauvek. Za brojeve do deset cifara to je 18 mesta (dužine 10 i 9), taman u `u64`. Kad su ključevi jednaki, kao kod 12 i 1212, jednaki su i spojevi, pa redosled ta dva ne menja rezultat.

Prednost ključa je što se pravi jednom po elementu, a ne u svakom poređenju. Koliko to vredi, izmereno je u [zadatku 179](problem:0179#kljuc). Tamo se vidi i gde gubi: na nizovima od tri do pet brojeva.

## Spoj bez pravljenja teksta

Za brojeve spoj može i da se izračuna, kao u rešenju [Spoj kao broj](problem:0179#brojevi):

```rust
fn joined(a: u64, b: u64) -> u64 {
    a * 10_u64.pow(b.checked_ilog10().unwrap_or(0) + 1) + b
}

assert_eq!(joined(3, 30), 330);
assert_eq!(joined(30, 3), 303);
assert_eq!(joined(7, 0), 70); // nula ima jednu cifru
```

Za tekstove proizvoljne dužine može da se poredi bez ijednog novog teksta, jer se iteratori nadovezuju i porede element po element:

```rust
use std::cmp::Ordering;

fn by_joined(a: &str, b: &str) -> Ordering {
    a.bytes().chain(b.bytes()).cmp(b.bytes().chain(a.bytes()))
}

// najmanji spoj: sortira se bez okretanja
let mut parts = ["jibw", "ji", "jp", "bw", "jibw"];
parts.sort_by(|a, b| by_joined(a, b));
assert_eq!(parts.concat(), "bwjibwjibwjijp");
```

Poslednji primer pokazuje i da tehnika ne važi samo za cifre. Za tekstove nad bilo kojom azbukom važi isti dokaz, samo sa drugom osnovom umesto 10.

## Složenost

O(n log n) poređenja, svako srazmerno dužini dva elementa. Kad je dužina ograničena, kao u zadatku 179, to je O(n log n) ukupno.

## Kada ne pomaže

- **Ne mora da se potroši sve.** Kad se bira k delova od n, dužine zapisa nisu iste, pa dokaz sa zamenom suseda ne važi za sam izbor.
- **Deo sme da se seče ili okrene.** Tada broj mogućnosti nije samo redosled.
- **Dovoljan je običan azbučni red.** Ako su svi delovi iste dužine, ab > ba je isto što i a > b.

## Na šta paziti

- **Same nule.** Spoj od `[0, 0]` je „00“. Ako se traži broj, proveri prvi element posle sortiranja.
- **Prelivanje.** Spoj 999.999.999 i 1.000.000.000 je oko 10¹⁹: ne staje u `i64`, a u `u64` staje.
- **Razlomak u `f64`.** Ključ a / (10^p − 1) ima mnogo cifara koje `f64` ne može da zapamti:

```rust
let (a, b) = (777_777_787_u64, 77_777_778_u64);
assert_eq!(a as f64 / 999_999_999.0, b as f64 / 99_999_999.0);
// a spojevi nisu isti
assert_ne!(format!("{a}{b}"), format!("{b}{a}"));
```

- **Prekratak ključ.** Brojevi 111111121 i 11111112 imaju istih prvih 15 cifara u ponavljanju, a razilaze se tek na šesnaestom mestu.
