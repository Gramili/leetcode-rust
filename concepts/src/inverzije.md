---
title: Inversions
serbian: Inverzije
summary: Parovi koji stoje pogrešnim redom, veći ispred manjeg. Njihov broj meri koliko je niz daleko od uređenog i koliko se dva redosleda ne slažu.
related: sortiranje, sortiranje-spajanjem, sortiranje-umetanjem, fenvikovo-stablo, permutacije, sazimanje-koordinata, rangiranje
---
## Šta je inverzija

Dva mesta u nizu čine inverziju ako je na levom **veći** broj nego na desnom. Jednaki brojevi nisu inverzija. Ne moraju da budu susedni: važno je samo ko je levo, a ko desno.

```niz
manji desno od 5 | [5] (2) 6 (1)
manji desno od 2 | ~5 [2] 6 (1)
manji desno od 6 | ~5 ~2 [6] (1)
```

U nizu 5, 2, 6, 1 to su parovi (5, 2), (5, 1), (2, 1) i (6, 1), dakle četiri.

- Uređen niz nema nijednu.
- Niz poređan naopako ima sve moguće parove, n · (n − 1) / 2. Za 100.000 brojeva je to skoro pet milijardi, pa ukupan broj ne staje u `i32`.

```rust
fn by_definition(a: &[i32]) -> u64 {
    let mut count = 0;
    for (i, x) in a.iter().enumerate() {
        count += a[i + 1..].iter().filter(|y| *y < x).count() as u64;
    }
    count
}

assert_eq!(by_definition(&[5, 2, 6, 1]), 4);
assert_eq!(by_definition(&[1, 2, 2, 3]), 0); // jednaki se ne broje
assert_eq!(by_definition(&[4, 3, 2, 1]), 6); // svi parovi
```

## Šta taj broj govori

**Koliko posla ima prosto sortiranje.** Zamena dva susedna broja koja stoje naopako ukloni tačno jednu inverziju: međusobni red im se popravi, a prema svima ostalima se ne menja ništa. Zato je najmanji broj zamena suseda koji uređuje niz jednak broju inverzija. [Sortiranje umetanjem](pojam:sortiranje-umetanjem) napravi baš toliko pomeranja, pa je na skoro uređenom nizu brzo, a na obrnutom sporo.

**Koliko se dva redosleda ne slažu.** Ako dva čitaoca poređaju istih deset knjiga, broj parova koje su poređali suprotno je broj inverzija jednog redosleda gledanog kroz drugi. Podeljen sa brojem svih parova daje meru od 0 (isti redosled) do 1 (sasvim obrnut). U statistici je na tome zasnovan Kendalov koeficijent.

```rust
use std::collections::HashMap;

/// Koliko parova dva spiska istih stavki ređaju suprotno.
fn disagreements(ours: &[&str], theirs: &[&str]) -> usize {
    let place: HashMap<_, _> = theirs.iter().zip(0..).collect();
    // naš redosled, zapisan mestima iz njihovog
    let seen: Vec<usize> = ours.iter().map(|x| place[x]).collect();
    (0..seen.len())
        .map(|i| seen[i + 1..].iter().filter(|y| **y < seen[i]).count())
        .sum()
}

let ours = ["a", "b", "c", "d"];
assert_eq!(disagreements(&ours, &["a", "b", "c", "d"]), 0);
assert_eq!(disagreements(&ours, &["b", "a", "c", "d"]), 1);
assert_eq!(disagreements(&ours, &["d", "c", "b", "a"]), 6);
```

## Brojanje uz spajanje

Pregledanje svih parova je O(n²). Do O(n log n) se dolazi tako što se odjednom prebroji cela grupa. [Sortiranje spajanjem](pojam:sortiranje-spajanjem) spaja dva uređena dela, a ceo desni deo je i u ulazu bio desno od levog. Kad desni broj ode u spoj pre preostalih levih, manji je od **svih** njih, i čini inverziju sa svakim.

```niz
levi čekaju, desni odlazi | ~2 [5] [6] -> (3) 9
```

Broj 3 odlazi pre 5 i 6, pa se odjednom broje dve inverzije.

```rust
/// Uredi `a` i vrati koliko je inverzija imao.
fn sort_and_count(a: &mut Vec<i32>) -> u64 {
    if a.len() < 2 {
        return 0;
    }
    let mut right = a.split_off(a.len() / 2);
    let mut count = sort_and_count(a) + sort_and_count(&mut right);

    let left = std::mem::take(a);
    let (mut i, mut j) = (0, 0);
    while i < left.len() || j < right.len() {
        // Kod jednakih ide levi, da se jednaki ne bi brojali.
        if j == right.len() || i < left.len() && left[i] <= right[j] {
            a.push(left[i]);
            i += 1;
        } else {
            a.push(right[j]);
            j += 1;
            // Svi levi koji još čekaju su veći od njega.
            count += (left.len() - i) as u64;
        }
    }
    count
}

let mut a = vec![5, 2, 6, 1];
assert_eq!(sort_and_count(&mut a), 4);
assert_eq!(a, [1, 2, 5, 6]);

let mut falling: Vec<i32> = (0..100_000).rev().collect();
assert_eq!(sort_and_count(&mut falling), 4_999_950_000);
```

Svaki par se broji tačno jednom: u onom jedinom spajanju u kom su mu članovi u različitim polovinama.

Isto može i sa druge strane: kad **levi** broj odlazi, pre njega je otišlo tačno onoliko desnih koliko ih je manje od njega. Zbir je isti, ali se tako dobija odgovor za svaki broj posebno. To radi zadatak [Count of Smaller Numbers After Self](problem:0315#spajanje).

## Brojanje uz evidenciju viđenih

Drugi put je obilazak zdesna nalevo. Za svaki broj se pita koliko je do sada viđenih manje od njega, pa se i on zabeleži. Potrebna je struktura koja brzo i beleži i odgovara:

- [Fenvikovo stablo](pojam:fenvikovo-stablo) nad vrednostima, kad su vrednosti mali celi brojevi. Tako radi izabrano rešenje [istog zadatka](problem:0315#fenwick).
- Isto stablo nad rednim brojevima vrednosti, kad su vrednosti velike; vidi [Coordinate compression](pojam:sazimanje-koordinata).
- [Uređen spisak](problem:0315#uredjen_spisak) sa binarnom pretragom. Kratko je, ali ubacivanje pomera sve iza sebe, pa je za velike nizove presporo.

Prednost ovog puta je što radi i kad brojevi stižu jedan po jedan: tada se ide sleva i broje raniji **veći**. Spajanje mora prvo da ima ceo niz.

## Kad uslov nije „veći od“

Neki zadaci traže parove i < j sa drugačijim uslovom, na primer da je levi više nego dvostruko veći od desnog, ili da je razlika u zadatom opsegu. Spajanje i dalje radi, uz jednu izmenu: parovi se prebroje **pre** spajanja, posebnim prolazom sa dva pokazivača, jer uslov za brojanje više nije isti kao uslov za redosled. Korak po korak je to u zadatku [Count of Range Sum](problem:0327#spajanje), gde razlika dva prefiksna zbira mora da bude u zadatom opsegu.

```rust
/// Parovi i < j za koje je a[i] > 2 * a[j]; usput uređuje `a`.
fn more_than_double(a: &mut [i64]) -> usize {
    if a.len() < 2 {
        return 0;
    }
    let (left, right) = a.split_at_mut(a.len() / 2);
    let mut count = more_than_double(left) + more_than_double(right);
    let mut j = 0;
    for x in left.iter() {
        // Oba dela su uređena, pa se j nikad ne vraća.
        while j < right.len() && *x > 2 * right[j] {
            j += 1;
        }
        count += j;
    }
    a.sort(); // umesto spajanja, da primer bude kratak
    count
}

assert_eq!(more_than_double(&mut [1, 3, 2, 3, 1]), 2);
```

## Na šta paziti

- **Jednaki brojevi.** U spajanju kod jednakih mora prvo levi, a u evidenciji zbir ne sme da obuhvati samu vrednost. Niz bez ponavljanja tu grešku ne otkriva, pa neka u testu uvek bude i niz jednakih.
- **Tip zbira.** Pojedinačan odgovor staje u 32 bita, a ukupan broj za 100.000 elemenata ne staje. Uzmi `u64`.
- **Smer.** „Manji desno od mene“ i „veći levo od mene“ daju isti zbir, ali različit raspored po mestima.
- **Broj inverzija nije broj premeštanja.** Ako stavka sme odjednom da skoči na bilo koje mesto, najmanji broj premeštanja je dužina niza minus [najduži rastući podniz](pojam:najduzi-rastuci-podniz). Inverzije broje samo zamene suseda.
