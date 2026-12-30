---
title: Interval scheduling
serbian: Raspoređivanje intervala
summary: Od mnogo termina koji se preklapaju izabrati što više onih koji mogu zajedno. Uvek se uzima onaj koji se prvi završava.
related: pohlepni-izbor, intervali, sortiranje, pokretna-linija, dinamicko-programiranje, partition-point
---
## Pitanje

Jedna sala, jedan radnik ili jedna mašina, a prijavljenih termina je više nego što staje. Svaki ima početak i kraj, i dva termina koja se preklapaju ne mogu oba. Koliko ih najviše može da se prihvati?

Zadatak [Non-overlapping Intervals](problem:0435#zadatak) pita isto to sa druge strane: koliko ih najmanje treba izbaciti. Zbir ta dva broja je ukupan broj termina, pa je dovoljno rešiti jedno. Na engleskom se problem zove i *activity selection*.

## Pravila koja zvuče dobro

Skoro svako prvo predloži jedno od ova tri pravila. Sva tri greše:

| pravilo | termini | da po pravilu | najviše može |
|---|---|---|---|
| ko prvi počinje | 0–9, 1–3, 4–6 | 1 | 2 |
| ko najkraće traje | 1–5, 4–6, 5–9 | 1 | 2 |
| ko smeta najmanjem broju drugih | vidi ispod | 3 | 4 |

Prvo greši kad neko počne rano i traje dugo. Drugo greši kad kratak termin stoji na granici dva duža. Treće greši ređe, i zato je najopasnije:

```rust
type Span = (i32, i32);

fn clash(a: Span, b: Span) -> bool {
    a.0 < b.1 && b.0 < a.1
}

/// Uzima termine redom kojim su dati, i preskače one koji smetaju uzetima.
fn take_in_order(spans: &[Span]) -> usize {
    let mut taken: Vec<Span> = Vec::new();
    for &span in spans {
        if taken.iter().all(|&t| !clash(t, span)) {
            taken.push(span);
        }
    }
    taken.len()
}

let mut spans = vec![
    (0, 4), (4, 8), (8, 12), (12, 16), // ova četiri mogu zajedno
    (6, 10),                           // smeta samo dvama
    (2, 5), (2, 5), (2, 5),
    (11, 14), (11, 14), (11, 14),
];
let all = spans.clone();
let hits = |s: Span| all.iter().filter(|&&other| clash(s, other)).count();
spans.sort_by_key(|&s| hits(s));
assert_eq!(spans[0], (6, 10)); // najmanje sukoba, pa se uzima prvi
assert_eq!(take_in_order(&spans), 3);

spans.sort_by_key(|&(_, end)| end);
assert_eq!(take_in_order(&spans), 4);
```

## Pravilo koje važi

Uzmi termin koji se **najranije završava**. Zatim od onih koji počinju na njegovom kraju ili kasnije opet uzmi onaj koji se najranije završava, i tako do kraja.

```niz
uređeno po kraju   | 1-3:a 0-5:b 4-6:c 3-7:d 6-9:e
uzima se           | {a} ~b {c} ~d {e}
```

Kad su termini uređeni po kraju, dovoljan je jedan prolaz i jedan broj, od kada je slobodno:

```rust
fn most(mut spans: Vec<(i32, i32)>) -> usize {
    spans.sort_unstable_by_key(|&(_, end)| end);
    let (mut count, mut free_from) = (0, i32::MIN);
    for (start, end) in spans {
        if start >= free_from {
            count += 1;
            free_from = end;
        }
    }
    count
}

assert_eq!(most(vec![(1, 3), (0, 5), (4, 6), (3, 7), (6, 9)]), 3);
assert_eq!(most(vec![(0, 9), (1, 3), (4, 6)]), 2);
assert_eq!(most(vec![(1, 5), (4, 6), (5, 9)]), 2);
```

Vreme je O(n log n) zbog uređivanja, a sam prolaz O(n).

## Zašto je tačno

Dokaz ide zamenom. Uzmi bilo koji ispravan izbor, i neka je X prvi termin u njemu. Neka je E termin sa najranijim krajem od svih.

- E se ne završava posle X.
- Svi ostali u izboru počinju na kraju X ili kasnije, dakle i na kraju E ili kasnije.
- Zato X može da se zameni sa E. Izbor ostaje ispravan i jednako velik.

Uvek dakle postoji najveći izbor koji počinje sa E. Za ostatak, termine koji počinju posle E, važi isto razmišljanje. Buduće termine zanima samo **dokle je zauzeto**, a ne kada je prethodni počeo ni koliko je trajao.

Scena [Zadatak](problem:0435#zadatak) istu zamenu pokazuje na slici, a scena [Najraniji kraj](problem:0435#najraniji_kraj) ceo prolaz.

## Kad podaci dolaze po početku

Kalendar je često već uređen po početku. Tada ne treba ponovo uređivati. Pamti se kraj poslednjeg prihvaćenog, a u sudaru ostaje onaj koji se **ranije završava**:

```rust
/// Koliko termina ispada; ulaz je uređen po početku.
fn removed(sorted_by_start: &[(i32, i32)]) -> usize {
    let (mut out, mut last_end) = (0, i32::MIN);
    for &(start, end) in sorted_by_start {
        if start >= last_end {
            last_end = end;
        } else {
            out += 1;
            last_end = last_end.min(end);
        }
    }
    out
}

assert_eq!(removed(&[(0, 5), (1, 3), (3, 7), (4, 6), (6, 9)]), 2);
```

Ovo liči na spajanje intervala iz zadatka [Merge Intervals](problem:0056#sortiranje), ali je tamo `max`, a ovde `min`. Spajanje pita dokle seže celina, a raspoređivanje kad se najpre oslobađa mesto.

## Kad termini ne vrede jednako

Ako svaki termin nosi cenu ili prioritet, a traži se najveći zbir, pravilo više ne važi. Jedan skup termin ume da vredi više od dva jeftina. Tada ide [dinamičko programiranje](pojam:dinamicko-programiranje): za svaki termin uređen po kraju bira se bolje od dva, bez njega ili sa njim i najboljim izborom pre njegovog početka.

```rust
/// Termini su (početak, kraj, vrednost).
fn best_value(mut jobs: Vec<(i32, i32, i32)>) -> i32 {
    jobs.sort_unstable_by_key(|job| job.1);
    let mut best = vec![0; jobs.len() + 1];
    for (i, &(start, _, value)) in jobs.iter().enumerate() {
        // Koliko ih se završava do početka ovog; svi su na početku niza.
        let fits = jobs[..i].partition_point(|job| job.1 <= start);
        best[i + 1] = best[i].max(best[fits] + value);
    }
    best[jobs.len()]
}

// Srednji preseca oba, ali vredi više nego oni zajedno.
assert_eq!(best_value(vec![(1, 4, 2), (3, 6, 9), (5, 8, 3)]), 9);
assert_eq!(best_value(vec![(1, 4, 1), (3, 6, 1), (5, 8, 1)]), 2);
```

Sa vrednošću 1 za svaki termin dobija se isti broj kao pohlepnim izborom. Taj račun je druga scena zadatka [Non-overlapping Intervals](problem:0435#binarna).

## Najmanje tačaka koje pogađaju sve

Isti prolaz odgovara i na pitanje koje izgleda drugačije: koliko najmanje trenutaka treba izabrati da svaki termin sadrži bar jedan? Tako glasi zadatak [Minimum Number of Arrows to Burst Balloons](problem:0452#zadatak), gde su termini baloni, a trenuci strele.

Dva broja su jednaka, i to se vidi iz samog postupka. Tačka se stavi u kraj prvog nepogođenog termina, pa se preskoče svi koji je sadrže:

- termini zbog kojih su tačke stavljene se međusobno ne dodiruju, pa **manje tačaka ne može**: svakom treba posebna;
- tačke pogađaju sve termine, pa ni **više razdvojenih termina ne može**: dva razdvojena ne mogu da dele tačku.

```rust
/// Najmanje tačaka tako da svaki zatvoren interval sadrži bar jednu.
fn fewest_points(mut spans: Vec<(i32, i32)>) -> Vec<i32> {
    spans.sort_unstable_by_key(|&(_, end)| end);
    let mut points: Vec<i32> = Vec::new();
    for (start, end) in spans {
        // Poslednja tačka je najdesnija, pa je dovoljno pitati za nju.
        if points.last().is_none_or(|&last| last < start) {
            points.push(end);
        }
    }
    points
}

assert_eq!(fewest_points(vec![(1, 6), (2, 8), (7, 12), (10, 16)]), [6, 12]);
// Dodir se ovde računa: jedna tačka pogađa oba.
assert_eq!(fewest_points(vec![(1, 2), (2, 3)]), [2]);
```

Pazi na dodir. Kod termina u jednoj sali on ne smeta, pa je uslov `start >= free_from`. Kod tačaka oba intervala sadrže zajednički kraj, pa je uslov strogo `last < start`.

## Srodna pitanja koja nisu ovo

- **Koliko sala treba da stanu svi?** Tu se niko ne izbacuje, nego se broji najveća gužva: [Meeting Rooms II](problem:0253#dva_niza) i [pokretna linija](pojam:pokretna-linija).
- **Može li sve u jednu salu?** Dovoljni su susedi po početku: [Meeting Rooms](problem:0252#zadatak).
- **Koliko je vremena ukupno zauzeto?** To je spajanje, a ne biranje.

## Na šta paziti

- **Dodir.** Ako termin sme da počne tačno kad se prethodni završi, uslov je `start >= free_from`. Ako između treba pauza, dodaj je na kraj.
- **Uređivanje po kraju, a ne po početku.** Greška u jednom indeksu daje kod koji radi na većini malih primera.
- **Više sala.** Za zadat broj sala pravilo se proširuje: termin ide u salu koja se oslobodila najkasnije, ali još na vreme. Sa bilo kojom slobodnom salom broj može da ispadne manji.
