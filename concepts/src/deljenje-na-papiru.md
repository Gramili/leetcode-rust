---
title: Long division
serbian: Deljenje na papiru
summary: Školsko deljenje cifru po cifru: ostatak puta 10 daje sledeću cifru i novi ostatak, a ponovljen ostatak znači period.
related: mnozenje-na-papiru, prenos-cifre, cifra-po-cifra, najveci-zajednicki-delilac, spori-i-brzi-pokazivac, hes-tabela, ciklus-i-korak, matematika
---
## Čemu služi

Procesor deli cele brojeve i daje celobrojni količnik i ostatak. Cifre **posle zareza** ne daje, a `f64` ima samo oko 16 tačnih cifara. Kad treba tačan decimalni zapis, ili više cifara nego što staje u tip, deli se kao u školi: cifru po cifru.

Postupak je par [množenju na papiru](pojam:mnozenje-na-papiru). Tamo se cifre sabiraju i prenosi se višak naviše. Ovde se deli, a **ostatak** se prenosi na sledeće, niže mesto.

## Kako radi

Za a / d, sa 0 ≤ a < d (ceo deo je već izdvojen), svaki korak je:

1. pomnoži ostatak sa 10 („spusti nulu“);
2. celobrojni količnik sa d je sledeća cifra;
3. ostatak tog deljenja je novi ostatak.

Za 3 / 7:

```niz
ostatak | 3 2 6 4 5 1 [3]
cifra | 4 2 8 5 7 1 _
```

30 = 4 · 7 + 2, pa je prva cifra 4, a ostatak 2. Zatim 20 = 2 · 7 + 6, i tako dalje. Posle šest koraka se vraća ostatak 3, i od tog mesta se sve ponavlja: 3/7 = 0,(428571).

```rust
/// Prvih `count` cifara posle zareza za a / d, kad je 0 <= a < d.
fn digits(mut rem: u64, den: u64, count: usize) -> String {
    let mut out = String::new();
    for _ in 0..count {
        rem *= 10;
        out.push(char::from(b'0' + (rem / den) as u8));
        rem %= den;
    }
    out
}

assert_eq!(digits(3, 7, 8), "42857142");
assert_eq!(digits(1, 8, 5), "12500");
assert_eq!(digits(1, 3, 4), "3333");
```

## Zašto se ponavlja

Sledeći ostatak zavisi **samo** od prethodnog: `r → r · 10 % d`. Ostatak je uvek od 0 do d − 1. Posle najviše d koraka se zato neki ostatak mora ponoviti ([golubiji princip](pojam:golubiji-princip)), a od tog trenutka i sve cifre. Ako se pojavi nula, ona prelazi u nulu, i zapis je konačan.

Bitno je da se prati ostatak, a ne cifra. U 13/28 = 0,46(428571) cifra 4 je i prva i treća, ali ostaci su 13 i 12, pa se tu ništa ne ponavlja.

## Gde počinje period

Tri načina, sva prikazana u zadatku [Fraction to Recurring Decimal](problem:0166#zadatak):

- **Pamćenje ostataka**: [heš tabela](pojam:hes-tabela) ostatak → mesto cifre. Prvi ponovljen ostatak kaže gde ide zagrada ([scena](problem:0166#hash)).
- **Krug u lancu**: ostaci su lanac sledbenika, pa [spori i brzi pokazivač](pojam:spori-i-brzi-pokazivac) nađe početak kruga bez pamćenja ([scena](problem:0166#flojd)).
- **Iz imenioca**: posle skraćivanja [NZD-om](pojam:najveci-zajednicki-delilac), ako je d = 2ᵅ · 5ᵝ · m i m nije deljivo sa 2 ni 5, pre perioda je tačno max(α, β) cifara, a period postoji samo ako je m > 1 ([scena](problem:0166#teorija)).

```rust
/// Broj cifara pre perioda i da li period postoji, za skraćeno a / d.
fn shape(den: u64) -> (u32, bool) {
    let twos = den.trailing_zeros();
    let mut rest = den >> twos;
    let mut fives = 0;
    while rest % 5 == 0 {
        rest /= 5;
        fives += 1;
    }
    (twos.max(fives), rest > 1)
}

assert_eq!(shape(8), (3, false));  // 1/8 = 0.125
assert_eq!(shape(6), (1, true));   // 1/6 = 0.1(6)
assert_eq!(shape(28), (2, true));  // 13/28 = 0.46(428571)
assert_eq!(shape(7), (0, true));   // 1/7 = 0.(142857)
```

Zašto baš toliko: množenje sa 10ᵗ skida t dvojki i t petica iz imenioca. Kad ih više nema, ostaje razlomak sa imeniocem m uzajamno prostim sa 10, a takav ima čist period, bez repa ispred.

## Koliko je dug period

Najviše d − 1 cifra. Tačno d − 1 je kod prostih brojeva kao što su 7, 17, 19 i 23: 1/17 ima period od 16 cifara. U opštem slučaju dužina perioda je najmanje p za koje je 10ᵖ − 1 deljivo sa m. Kod velikog imenioca period zato može da bude ogroman: 1/(2³¹ − 1) ima period od oko 195 miliona cifara, pa zadatak 166 garantuje kratak odgovor.

## Zamke

- **Prelivanje pri množenju ostatka.** Ostatak je manji od d, pa je r · 10 < 10 · d. Za d do 2³¹ to staje u `u64`, a u `i32` ne.
- **Znak.** Deli se apsolutnim vrednostima, a znak se odredi posebno. −2³¹ nema apsolutnu vrednost u `i32`; vidi [unsigned_abs](pojam:unsigned-abs).
- **Neskraćen razlomak.** Pravilo o dvojkama i peticama važi za skraćen razlomak: 3/6 nije periodično iako je 6 = 2 · 3.
- **Poređenje cifara umesto ostataka**, kao u primeru 13/28 iznad.

## Složenost

Jedno deljenje po cifri, dakle O(L) za L cifara. Deljenje `u64` je među najsporijim celobrojnim instrukcijama, pa se kod velikog broja cifara isplati da jedan korak daje više cifara odjednom: množi se sa 10ᵏ umesto sa 10, a količnik se ispiše sa k cifara, kao blokovi kod [množenja](pojam:mnozenje-na-papiru).
