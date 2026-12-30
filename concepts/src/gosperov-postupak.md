---
title: Gosper's hack
serbian: Gosperov postupak
summary: Nekoliko operacija nad bitovima koje sa jedne maske prelaze pravo na sledeću veću sa istim brojem jedinica.
related: bitmaska, podskupovi, kombinacije, trailing-zeros-i-count-ones, pomeranje-bitova, operacije-nad-bitovima
---
## Čemu služi

Podskup je [bitmaska](pojam:bitmaska), a podskupovi od tačno k elemenata su maske sa tačno k jedinica. Kako ih nabrojati?

Najjednostavnije je proći kroz sve maske i proveriti svaku. Za 20 bitova i k = 2 to je preko milion provera zbog 190 pogodaka. Gosperov postupak pravi samo prave maske, od najmanje ka najvećoj:

```niz
k = 2, četiri bita | 0011:3 -> 0101:5 -> 0110:6 -> 1001:9 -> 1010:10 -> 1100:12
```

Ime je dobio po Bilu Gosperu. Opisan je u zbirci trikova HAKMEM iz 1972. godine.

## Postupak

```rust
/// Najmanji broj veći od `mask` sa isto toliko jedinica.
fn next_same_count(mask: u32) -> u32 {
    let shift = mask.trailing_zeros();
    let moved = mask + (1 << shift);
    moved | (mask ^ moved) >> (shift + 2)
}

assert_eq!(next_same_count(0b0011), 0b0101);
assert_eq!(next_same_count(0b0110), 0b1001);
assert_eq!(next_same_count(0b0101_1100), 0b0110_0011);
```

Petlje nema. Korak traje isto za svaku masku, bez obzira na to koliko ima bitova i koliko jedinica.

## Kako radi

Gledaju se uzastopne jedinice na najnižem kraju maske. U maski `0101 1100` to su tri jedinice, a desno od njih su dve nule, pa je `shift = 2`.

```niz
mask         | 0 1 0 [1] [1] [1] 0 0
mask + 100   | 0 1 {1} 0 0 0 0 0
razlika      | 0 0 (1) (1) (1) (1) 0 0
spušteno     | 0 0 0 0 0 0 {1} {1}
sledeća      | 0 1 {1} 0 0 0 {1} {1}
```

1. **Sabiranje najniže jedinice.** Prenos prođe kroz celu grupu, ugasi je, i upali prvu nulu iznad nje. Jedna jedinica je time otišla za mesto uvis, a ostale iz grupe su nestale.
2. **Razlika.** `mask ^ moved` su tačno bitovi koji su se promenili: cela grupa i nula iznad nje. Ako je grupa imala g jedinica, ovde ih je g + 1.
3. **Vraćanje.** Nazad treba g − 1 jedinica, i to na sam desni kraj. Pomeranje za `shift` spusti ih do kraja, a još za 2 izbaci dve suvišne.
4. **Spajanje.** Operacija `|` spaja gornji i donji deo.

```rust
let mask = 0b0101_1100_u32;
let moved = mask + 0b100;
assert_eq!(moved, 0b0110_0000);
assert_eq!(mask ^ moved, 0b0011_1100);
assert_eq!((mask ^ moved) >> 4, 0b0000_0011);
assert_eq!(moved | 0b0000_0011, 0b0110_0011);
```

## Zašto je to baš sledeća

Sledeći veći broj nastaje tako što se neka nula pretvori u jedinicu, a sve levo od nje ostane isto. Da broj bude što manji, ta nula treba da bude što niže.

Ne može svaka. Broj jedinica mora da ostane isti, pa desno od te nule mora da bude bar jedna jedinica koja će nestati. Najniža nula sa tom osobinom je baš prva iznad najniže grupe.

Kad je gornji deo određen, preostalih g − 1 jedinica treba rasporediti desno tako da broj bude najmanji. To znači sve na desni kraj. Između stare i nove maske zato nema nijedne sa istim brojem jedinica.

Možeš i da proveriš, poređenjem sa prolazom kroz sve maske:

```rust
fn next_same_count(mask: u32) -> u32 {
    let shift = mask.trailing_zeros();
    let moved = mask + (1 << shift);
    moved | (mask ^ moved) >> (shift + 2)
}

for k in 1..=10_u32 {
    let slow: Vec<u32> = (0..1 << 10)
        .filter(|mask: &u32| mask.count_ones() == k)
        .collect();
    let first = (1 << k) - 1;
    let fast: Vec<u32> =
        std::iter::successors(Some(first), |&m| Some(next_same_count(m)))
            .take_while(|&m| m < 1 << 10)
            .collect();
    assert_eq!(fast, slow);
}
```

## Cela petlja

Prva maska ima k jedinica na desnom kraju, a petlja staje kad maska pređe n bitova:

```rust
let (n, k) = (4, 2);
let mut masks = Vec::new();
let mut mask = (1_u32 << k) - 1;
while mask < 1 << n {
    masks.push(mask);
    let shift = mask.trailing_zeros();
    let moved = mask + (1 << shift);
    mask = moved | (mask ^ moved) >> (shift + 2);
}
assert_eq!(masks, [0b0011, 0b0101, 0b0110, 0b1001, 0b1010, 0b1100]);
```

## Drugi zapis: sa deljenjem

Na mnogim mestima postupak izgleda ovako:

```rust
let mask = 0b0101_1100_u32;
let low = mask & mask.wrapping_neg(); // samo najniža jedinica
let moved = mask + low;
let next = (((moved ^ mask) >> 2) / low) | moved;
assert_eq!(next, 0b0110_0011);
```

Deljenje stepenom dvojke `low` je isto što i pomeranje za `shift`. Pošto procesor ume brzo da izbroji nule na kraju, pomeranje je bolji izbor: deljenje je među najsporijim operacijama.

## Kada pomaže

- **[Dinamičko programiranje po podskupovima](pojam:dp-nad-podskupovima)**, kad se prvo rešavaju svi manji pa svi veći. Veličina po veličina, bez sortiranja maski. Na delu je u zadatku [Android Unlock Patterns](problem:0351#stanja).
- **Skup je već maska**, i dalje se tako koristi: za proveru preseka, kao indeks u tabeli.
- **Potrebne su kombinacije mesta**, a obrađuju se jedna po jedna. U zadatku [Binary Watch](problem:0401#maske) su mesta lampice na satu, a svaka maska se odmah pročita kao vreme.

## Kada ne pomaže

- **Kombinacija treba kao niz.** Tada se svaka maska mora raspakovati, bit po bit. U zadatku [Combinations](problem:0077#poredjenje) je zato za duže kombinacije brži postupak koji radi pravo na nizu.
- **Postoje pravila koja rano odbacuju izbor.** Postupak ne ume da preskoči grupu maski. To ume [vraćanje unazad](pojam:vracanje-unazad).
- **Elemenata ima više od 64, odnosno 128.** Maska mora da stane u jedan broj.

## Zamke

- **Maska nula.** Za k = 0 je `trailing_zeros` jednako širini tipa, pa pomeranje za toliko prekida program. Prazan podskup treba obraditi posebno.
- **Nema mesta iznad.** Ako su jedinice na samom vrhu tipa, `mask + (1 << shift)` prekorači opseg. Tip mora da ima bar jedan bit više od n.
- **Redosled nije rečnički.** Maske rastu kao brojevi, pa prvo odlučuje najveći element. Za n = 4 i k = 2 redosled je 12, 13, 23, 14, a ne 12, 13, 14, 23.
- **Broj 2 u pomeranju.** Lako se zaboravi, a rezultat tada ima previše jedinica. Provera sa `count_ones` odmah otkrije grešku.

## Gde se vidi na delu

Scena [Gosperov postupak](problem:0077#gosper) u zadatku Combinations prikazuje sva četiri reda bitova, za svaku masku posebno.
