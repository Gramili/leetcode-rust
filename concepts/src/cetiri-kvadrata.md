---
title: Lagrange's four-square theorem
serbian: Lagranžova teorema o četiri kvadrata
summary: Svaki prirodan broj je zbir najviše četiri kvadrata, a tri nisu dovoljna samo za brojeve oblika 4ᵃ · (8b + 7).
related: matematika, modularna-aritmetika, dva-pokazivaca, pohlepni-izbor, problem-ranca, iterativno-produbljivanje, legendrova-formula
---
## Tvrdnja

Svaki prirodan broj može da se napiše kao zbir **najviše četiri** kvadrata celih brojeva. To je dokazao Lagranž 1770. godine. Broj može da bude ogroman, a četiri sabirka su i dalje dovoljna.

```niz
12 = | [4] [4] [4]
13 = | {9} {4}
16 = | {16}
7 = | [4] [1] [1] [1]
```

Za algoritme je to važno iz jednog razloga: odgovor na pitanje „koliko najmanje kvadrata“ nije nepoznat broj, nego jedan od četiri. Umesto da se traži, može da se **proveri kojoj grupi broj pripada**.

## Ko u koju grupu spada

| Najmanje kvadrata | Kada | Ko je dokazao |
|---|---|---|
| 1 | broj je i sam kvadrat | |
| 2 | svaki prost činilac oblika 4b + 3 javlja se paran broj puta | Ojler, po Fermaovoj tvrdnji |
| 4 | broj je oblika 4ᵃ · (8b + 7) | Ležandr |
| 3 | sve ostalo | |

Uslovi se proveravaju redom: broj koji ispunjava uslov iz prvog reda ispunjava i onaj iz drugog, a pripada grupi 1.

Treći red je Ležandrova teorema o tri kvadrata. Uslov se čita ovako: deli broj sa 4 dok može, pa pogledaj ostatak pri deljenju sa 8. Ako je 7, tri kvadrata nisu dovoljna.

```rust
/// Da li su za n potrebna sva četiri kvadrata.
fn needs_four(mut n: u32) -> bool {
    while n > 0 && n % 4 == 0 {
        n /= 4;
    }
    n % 8 == 7
}

let first: Vec<u32> = (1..=63).filter(|&n| needs_four(n)).collect();
assert_eq!(first, [7, 15, 23, 28, 31, 39, 47, 55, 60, 63]);
```

Takav je približno svaki šesti broj:

```rust
fn needs_four(mut n: u32) -> bool {
    while n > 0 && n % 4 == 0 {
        n /= 4;
    }
    n % 8 == 7
}

assert_eq!((1..=60_000).filter(|&n| needs_four(n)).count(), 9_997);
```

Uz četiri kvadrata ne treba mešati [Ležandrovu formulu](pojam:legendrova-formula). Ona nosi ime istog matematičara, a govori o nečem sasvim drugom: koliko puta prost broj deli n!.

## Zašto 8b + 7 ne može sa tri

Ovaj smer je kratak. Posmatra se samo ostatak pri deljenju sa 8, kao u [modularnoj aritmetici](pojam:modularna-aritmetika). Kvadrat ima samo tri moguća ostatka:

```niz
koren   | 0 1 2 3 4 5 6 7
kvadrat | 0 1 4 9 16 25 36 49
ostatak | {0} {1} {4} 1 0 1 4 1
```

Zbir tri broja iz skupa 0, 1, 4 nikad ne daje ostatak 7:

```rust
let rests = [0, 1, 4];
let mut reachable = [false; 8];
for a in rests {
    for b in rests {
        for c in rests {
            reachable[(a + b + c) % 8] = true;
        }
    }
}
assert_eq!(reachable, [true, true, true, true, true, true, true, false]);
```

Sa četiri sabirka 7 može: 4 + 1 + 1 + 1.

## Zašto se četvorke skidaju

Neparan kvadrat pri deljenju sa 4 daje ostatak 1, a paran 0. Ako je zbir **najviše tri** kvadrata deljiv sa 4, neparnih ne sme da bude nijedan: jedan, dva ili tri bi dali ostatak 1, 2 ili 3. Svi koreni su dakle parni i mogu da se prepolove, pa je i četiri puta manji broj zbir isto toliko kvadrata.

U drugom smeru je očigledno: kad se svaki koren udvostruči, zbir se učetvorostruči. Zato **m i 4m imaju isti odgovor**. Kod sa četiri sabirka prvi deo ne važi (4 = 1 + 1 + 1 + 1), ali tada je sve jasno i bez njega: ako za 4m ne mogu tri, ne mogu ni za m.

Obrnuta tvrdnja, da su za **sve** ostale brojeve tri dovoljna, mnogo je teža. Dokaz traži teoriju kvadratnih oblika, i ovde se koristi kao gotova činjenica. Isto važi i za samu Lagranžovu teoremu. Njen dokaz ima dva dela: proizvod dva zbira četiri kvadrata je opet takav zbir (Ojlerova jednakost), pa je dovoljno dokazati tvrdnju za proste brojeve.

## Ceo postupak

Za jedan i dva kvadrata dovoljna su [dva pokazivača](pojam:dva-pokazivaca) preko korena: mali raste, veliki opada.

```rust
use std::cmp::Ordering;

fn fewest_squares(mut n: u32) -> u32 {
    while n % 4 == 0 {
        n /= 4;
    }
    if n % 8 == 7 {
        return 4;
    }
    let (mut a, mut b) = (0, n.isqrt());
    while a <= b {
        match (a * a + b * b).cmp(&n) {
            Ordering::Equal => return if a == 0 { 1 } else { 2 },
            Ordering::Less => a += 1,
            // b ovde nije 0: tada bi i a bilo 0, a zbir premali
            Ordering::Greater => b -= 1,
        }
    }
    3
}

let answers: Vec<u32> = (1..=16).map(fewest_squares).collect();
assert_eq!(answers, [1, 2, 3, 1, 2, 3, 4, 2, 1, 2, 3, 3, 2, 3, 4, 1]);
```

Vreme je O(√n), a memorija O(1). Korak po korak je u zadatku [Perfect Squares](problem:0279#cetiri_kvadrata). Tamo su uporedo i dva rešenja koja o kvadratima ne znaju ništa: [tabela](problem:0279#tabela) i [pretraga u širinu](problem:0279#slojevi).

## Kad trebaju i sami sabirci

Teorema kaže koliko ih je, ali ne i koji su. Za brojeve do nekoliko miliona sabirci se nađu isprobavanjem. Kad se zna da je odgovor 3, uzima se redom a i traže dva kvadrata za ostatak. Kad je 4, dovoljno je izdvojiti 4ᵃ: broj 8b + 7 umanjen za 1 je 8b + 6, a on je sigurno zbir tri kvadrata.

```rust
/// Najkraći zapis; `count` kvadrata je dovoljno.
fn write(n: u32, count: u32) -> Option<Vec<u32>> {
    if count == 1 {
        let root = n.isqrt();
        return (root > 0 && root * root == n).then(|| vec![n]);
    }
    (1..=n.isqrt()).rev().find_map(|root| {
        let mut rest = write(n - root * root, count - 1)?;
        rest.push(root * root);
        Some(rest)
    })
}

let shortest = |n| (1..=4).find_map(|count| write(n, count));
assert_eq!(shortest(13), Some(vec![4, 9]));
assert_eq!(shortest(12), Some(vec![4, 4, 4]));
assert_eq!(shortest(28), Some(vec![1, 1, 1, 25]));
```

Ovo je [postepeno produbljivanje](pojam:iterativno-produbljivanje), i kratko je baš zato što dubina ne prelazi četiri.

## Koliko ima takvih zapisa

Jakobi je 1834. dao i tačan broj zapisa sa četiri kvadrata, kad se broje i nula, i znak korena, i redosled: 8 puta zbir delilaca broja n koji nisu deljivi sa 4. Pošto je 1 uvek takav delilac, taj broj nikad nije nula, pa iz toga sledi i Lagranžova teorema.

```rust
fn listed(n: i32) -> i32 {
    let r = -(n.isqrt())..=n.isqrt();
    let mut count = 0;
    for a in r.clone() {
        for b in r.clone() {
            for c in r.clone() {
                for d in r.clone() {
                    count += i32::from(a * a + b * b + c * c + d * d == n);
                }
            }
        }
    }
    count
}

for n in 1..=30 {
    let divisors = (1..=n).filter(|d| n % d == 0 && d % 4 != 0);
    assert_eq!(listed(n), 8 * divisors.sum::<i32>());
}
```

## Kada ne pomaže

- **Sabirci nisu svi kvadrati.** Ako neki nedostaju, ili umesto njih stoje vrednosti novčanica, teorema ne važi. Tada je to [ranac](pojam:problem-ranca).
- **Kvadrati moraju da budu različiti.** Za 12 bi 4 + 4 + 4 bilo nedozvoljeno, i takvog zapisa nema uopšte.
- **Drugi stepeni.** Slične granice postoje, ali su druge: za kubove je uvek dovoljno devet, a za četvrte stepene devetnaest. To je Varingov problem.

## Na šta paziti

- **Najveći kvadrat prvi** nije tačan postupak, iako je granica mala. Za 12 daje 9 + 1 + 1 + 1. Vidi [Pohlepni izbor](pojam:pohlepni-izbor).
- **Nula.** Petlja koja deli sa 4 se za n = 0 nikad ne završava, jer je i 0 deljivo sa 4. Proveri je pre petlje.
- **Zaboravljeno skidanje četvorki.** Provera samo `n % 8 == 7` propusti 28, 60 i 92. Greška je retka, pa lako prođe male testove.
- **Koren preko decimalnih brojeva.** Za 32-bitne brojeve je `f64` dovoljno tačan. Za 64-bitne može da pogreši za jedan, pa tada koristi `isqrt`.
