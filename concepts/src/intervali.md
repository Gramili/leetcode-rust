---
title: Intervals
serbian: Intervali
summary: Delovi ose zadati početkom i krajem. Skoro svaki zadatak sa njima počinje pitanjem da li se dva dodiruju i kojim ih redom gledati.
related: pokretna-linija, sortiranje, pohlepni-izbor, binarna-pretraga, last-mut, sort-unstable-by-key, partition-point, splice, rasporedjivanje-intervala
---
## Šta je interval

Interval `[a, b]` su sva mesta na osi od a do b. To može da bude termin u kalendaru, opseg stranica, deo teksta ili zauzeto mesto na disku. U zadacima je obično dat kao par brojeva, a ponekad kao niz od dva broja.

Prvo treba razjasniti da li **krajevi pripadaju** intervalu. Kod zatvorenog `[1, 4]` pripadaju oba. Kod poluotvorenog `[1, 4)` poslednji ne pripada, kao kod opsega `1..4` u Rustu. Od toga zavisi da li se `1..4` i `4..5` dodiruju.

## Da li imaju nešto zajedničko

Dva intervala mogu da stoje na mnogo načina: jedan levo, delimično preko, jedan unutar drugog, i tako dalje. Nabrajanje svih slučajeva lako dovede do greške. Lakše je opisati kada **nemaju** ništa zajedničko: jedan se završava pre nego što drugi počne. Preklapanje je sve ostalo:

```rust
/// Zatvoreni intervali: i zajednička granica se računa.
fn touch(a: (i32, i32), b: (i32, i32)) -> bool {
    a.0 <= b.1 && b.0 <= a.1
}

assert!(touch((1, 5), (3, 8))); // delimično
assert!(touch((1, 9), (3, 4))); // jedan unutar drugog
assert!(touch((1, 4), (4, 6))); // samo granica
assert!(!touch((1, 2), (3, 4))); // između 2 i 3 je prazno
```

Uslov se čita ovako: svaki počinje pre nego što se drugi završi. Kod poluotvorenih intervala se `<=` zameni sa `<`.

## Presek i unija

Presek počinje na **većem** početku, a završava se na **manjem** kraju. Unija je obrnuto, ali ima smisla samo ako se intervali dodiruju, jer bi inače obuhvatila i prazninu između:

```rust
fn intersection(a: (i32, i32), b: (i32, i32)) -> Option<(i32, i32)> {
    let (start, end) = (a.0.max(b.0), a.1.min(b.1));
    (start <= end).then_some((start, end))
}

fn union(a: (i32, i32), b: (i32, i32)) -> Option<(i32, i32)> {
    intersection(a, b).map(|_| (a.0.min(b.0), a.1.max(b.1)))
}

assert_eq!(intersection((1, 5), (3, 8)), Some((3, 5)));
assert_eq!(intersection((1, 2), (4, 6)), None);
assert_eq!(union((1, 9), (3, 4)), Some((1, 9)));
```

Poslednji red je najčešća zamka: kraj unije je **veći od dva kraja**, a ne kraj onog koji počinje kasnije.

Presek dva pravougaonika su dva ovakva preseka, jedan po x i jedan po y: [Rectangle Area](problem:0223#zadatak). Ako se umesto `Option` računa samo dužina, negativna mora da postane 0 pre množenja, jer dva minusa daju plus.

## Sortiranje je prvi korak

Dok su izmešani, svaki interval može da dodiruje bilo koji drugi. Kad se poređaju po početku, oni koji se dodiruju stoje zajedno, i dovoljan je jedan prolaz. Tako radi zadatak [Merge Intervals](problem:0056#sortiranje):

```rust
fn merge(mut intervals: Vec<(i32, i32)>) -> Vec<(i32, i32)> {
    intervals.sort_unstable();
    let mut merged: Vec<(i32, i32)> = Vec::new();
    for (start, end) in intervals {
        match merged.last_mut() {
            Some(group) if start <= group.1 => group.1 = group.1.max(end),
            _ => merged.push((start, end)),
        }
    }
    merged
}

assert_eq!(merge(vec![(8, 10), (1, 9), (2, 4), (12, 13)]), [(1, 10), (12, 13)]);
```

Uređuje se po početku kad se intervali spajaju, a po **kraju** kad se bira što više onih koji mogu zajedno: [Interval scheduling](pojam:rasporedjivanje-intervala).

## Po početku ili po kraju

Izbor ključa zavisi od pitanja:

| Pitanje | Sortira se po |
|---|---|
| spoji one koji se dodiruju | početku |
| izaberi najviše njih koji se ne dodiruju | kraju |
| preklapaju li se ikoja dva | početku, pa samo [susedi](problem:0252#susedi) |
| koliko ih se istovremeno preklapa | svim krajevima, kao [pokretna linija](pojam:pokretna-linija) |

Za drugi red je razlog [pohlepni izbor](pojam:pohlepni-izbor): onaj koji se najranije završava ostavlja najviše mesta za ostale.

```rust
/// Najviše intervala koji nemaju zajedničku tačku.
fn most_apart(mut intervals: Vec<(i32, i32)>) -> usize {
    intervals.sort_unstable_by_key(|&(_, end)| end);
    let (mut count, mut free_from) = (0, i32::MIN);
    for (start, end) in intervals {
        if start > free_from {
            count += 1;
            free_from = end;
        }
    }
    count
}

assert_eq!(most_apart(vec![(1, 10), (2, 3), (4, 5), (5, 8)]), 2);
```

Po početku bi prvi bio uzet `(1, 10)`, i za ostale ne bi bilo mesta.

## Kad su već razdvojeni i poređani

Tada su poređani i počeci i krajevi, a ne samo jedni. Zato se svaka granica može naći [binarnom pretragom](pojam:partition-point), što koristi zadatak [Insert Interval](problem:0057#dve_pretrage):

```rust
let list = [(1, 2), (3, 5), (6, 7), (8, 10), (12, 16)];
let new = (4, 8);

let from = list.partition_point(|iv| iv.1 < new.0); // završavaju se ranije
let to = list.partition_point(|iv| iv.0 <= new.1); // počinju na vreme
assert_eq!(&list[from..to], [(3, 5), (6, 7), (8, 10)]);
```

Ako intervali smeju da se preklapaju, ovo ne važi: kod `(1, 10), (2, 3)` su počeci poređani, a krajevi nisu.

## Na šta paziti

- **Dodir ili ne.** Pročitaj u zadatku da li `[1, 4]` i `[4, 5]` treba spojiti. Razlika je jedan znak, a primeri je često ne pokažu.
- **Tačka.** `[5, 5]` je ispravan interval kad su krajevi uključeni.
- **Dužina.** Razdaljina od a do b je b − a. Broj celih mesta u zatvorenom intervalu je b − a + 1.
- **Susedni brojevi.** `[1, 2]` i `[3, 4]` nemaju zajedničku tačku. Ako se broje cela mesta, na primer stranice, možda ih ipak treba spojiti. Tada uslov glasi `start <= end + 1`.
