---
title: Binary search on the answer
serbian: Binarna pretraga po odgovoru
summary: Ne polovi se niz, nego raspon mogućih odgovora: za svaku vrednost se proveri da li je dovoljna, a provera se menja samo jednom.
related: binarna-pretraga, stepenicasta-pretraga, partition-point, prebrojavanje, izbor-k-tog-elementa, kazna-umesto-ogranicenja, eksponencijalna-pretraga, abs-diff
---
## Ideja

Obična [binarna pretraga](pojam:binarna-pretraga) traži broj u uređenom nizu. Ovde niza nema. Uređeni su **mogući odgovori**, jer su to brojevi, a za svaki može da se odgovori na pitanje „da li je ovoliko dovoljno?“.

Uslov je samo jedan: kad je neka vrednost dovoljna, dovoljna je i svaka veća. Odgovori tada idu ovako:

```niz
kapacitet | 5 6 7 8 9 10 11
dovoljno? | ne ne ne {da} (da) (da) (da)
```

Traži se prvo „da“. Svaka provera odbaci polovinu raspona, pa je za milijardu mogućih odgovora dovoljno tridesetak provera.

Računanje najmanje vrednosti ume da bude teško, a **provera jedne date vrednosti** laka. Tu je cela dobit: teško pitanje se zameni sa nekoliko lakih.

## Osnovni oblik

Paketi moraju da se pošalju redom, svaki dan jedna tura. Koliki je najmanji kapacitet sa kojim se stigne za zadat broj dana?

```rust
/// Koliko dana treba kad u jednu turu staje `capacity`.
fn days(weights: &[u32], capacity: u32) -> u32 {
    let (mut days, mut load) = (1, 0);
    for &w in weights {
        if load + w > capacity {
            days += 1;
            load = 0;
        }
        load += w;
    }
    days
}

fn smallest_capacity(weights: &[u32], limit: u32) -> u32 {
    // Manje od najtežeg paketa ne može, a sa zbirom sve ide odjednom.
    let mut low = weights.iter().copied().max().unwrap_or(0);
    let mut high = weights.iter().sum();
    while low < high {
        let middle = low + (high - low) / 2;
        if days(weights, middle) <= limit {
            high = middle; // dovoljno je, možda može i manje
        } else {
            low = middle + 1; // premalo, i sve ispod je premalo
        }
    }
    low
}

assert_eq!(smallest_capacity(&[3, 2, 2, 4, 1, 4], 3), 6);
assert_eq!(smallest_capacity(&[5], 1), 5);
```

Pravilo koje važi u svakom krugu: **odgovor je između `low` i `high`, uključujući oba**. Zato `high` ostaje na sredini, koja je možda baš odgovor, a `low` je preskače.

## Tri stvari koje treba proveriti

1. **Granice.** Odgovor mora da bude između početnog `low` i `high`. Preširok raspon košta svega nekoliko krugova više, a preuzak daje pogrešan odgovor.
2. **Jedna promena.** Ako provera ume da kaže „da“, pa „ne“, pa opet „da“, polovljenje promaši bez ikakvog upozorenja.
3. **Cena provere.** Ukupno vreme je broj krugova puta jedna provera. Za raspon širine W krugova ima oko log₂ W, ma koliki bio ulaz.

## Prebrojavanje kao provera

Česta provera je „koliko ih ima do x?“. Tako se nalazi k-ti po veličini, a da se ništa ne uređuje. Ako do x ima bar k brojeva, k-ti nije veći od x.

```rust
/// k-ti najmanji (k od jedan) iz više uređenih izvora, bez spajanja.
fn kth(sources: &[&[i32]], k: usize) -> i32 {
    let mut low = sources.iter().filter_map(|s| s.first()).copied().min().unwrap();
    let mut high = sources.iter().filter_map(|s| s.last()).copied().max().unwrap();
    while low < high {
        let middle = low + (high.abs_diff(low) / 2) as i32;
        let up_to = |s: &&[i32]| s.partition_point(|&v| v <= middle);
        if sources.iter().map(up_to).sum::<usize>() >= k {
            high = middle;
        } else {
            low = middle + 1;
        }
    }
    low
}

let (a, b, c) = ([-7, 1, 9], [2, 2, 30], [5]);
let sources = [&a[..], &b[..], &c[..]];
let all: Vec<i32> = (1..=7).map(|k| kth(&sources, k)).collect();
assert_eq!(all, [-7, 1, 2, 2, 5, 9, 30]);
```

Izvori mogu da budu i na različitim računarima. Svaki vraća samo jedan broj po krugu, a nijedan podatak se ne prenosi.

U zadatku [Kth Smallest Element in a Sorted Matrix](problem:0378#po_vrednosti) su redovi izvori. Pošto rastu i kolone, svi se zajedno prebroje jednim [stepenastim hodom](pojam:stepenicasta-pretraga). Kod [Find K Pairs with Smallest Sums](problem:0373#po_zbiru) tabela čak i ne postoji: polje je zbir dva broja i računa se usput. Isti postupak bez uređenosti radi u [Find the Duplicate Number](problem:0287#polovljenje), gde se svaki put prebroji ceo niz.

## Da li nađena vrednost stvarno postoji

Sredina raspona obično nije nijedan od datih brojeva. Zato deluje čudno što se pretraga uvek zaustavi baš na postojećem.

Neka je c(x) broj podataka koji nisu veći od x. Pretraga stane na najmanjem v za koje je c(v) ≥ k. Za v − 1 to još ne važi, dakle c(v − 1) < k. Broj se povećao tačno između v − 1 i v, a razlika je broj podataka **jednakih** v. Bar jedan takav postoji.

Dokaz važi samo za cele brojeve i samo kad je c broj podataka. Kod kapaciteta iz prvog primera važi drugi, još kraći. Uz najmanji dovoljan kapacitet v pogleda se najteža tura, M. Ista podela staje i u kapacitet M, a v je najmanji, pa je M = v. Odgovor je dakle zbir jedne stvarne ture.

Zato provera može da vrati i M, i gornja granica silazi pravo na njega. Tako radi [Split Array Largest Sum](problem:0410#po_odgovoru), gde se isti zadatak rešava i bez pretrage, tabelom.

Može i neposrednije: pri prebrojavanju se usput zapamti najveći podatak do sredine i najmanji iznad nje, pa se granice pomeraju na njih. Tada su stalno na postojećim brojevima, i preskaču prazan deo raspona.

## Zamke

- **Zbir u sredini.** `(low + high) / 2` može da pređe opseg tipa. Uz to, deljenje u Rustu zaokružuje ka nuli, pa je kod negativnih brojeva sredina ponekad jednaka gornjoj granici:

```rust
let (low, high) = (-3_i32, -2_i32);
assert_eq!((low + high) / 2, -2); // high = middle ne menja ništa
assert_eq!(low + (high - low) / 2, -3);
```

- **Razlika u tipu sa znakom.** Između najmanjeg i najvećeg `i32` je preko četiri milijarde. [abs_diff](pojam:abs-diff) vraća `u32`, gde to staje.
- **Traži se najveća dovoljna vrednost.** Tada je `low = middle` i `high = middle - 1`, a sredina mora da se zaokruži **naviše**. Inače se za dva susedna broja petlja vrti u mestu.
- **Decimalni brojevi.** Uslov `low < high` ume da se nikad ne završi. Zada se broj krugova, na primer 60, ili tražena tačnost.
- **Provera koja se vara.** Jedan pogrešan odgovor odbaci polovinu u kojoj je rešenje. Tako je kod nestabilnog testa u [First Bad Version](problem:0278#polovljenje).

## Kada ne

Ako su mogući odgovori malobrojni, ili se provera ne menja samo jednom, bolje je proveriti redom. Ako su podaci već u jednom nizu, k-ti se nalazi brže [izborom k-tog elementa](pojam:izbor-k-tog-elementa), koji ceo niz pređe nekoliko puta, a ne tridesetak. A kad gornja granica nije poznata, prvo se traži [udvostručavanjem koraka](pojam:eksponencijalna-pretraga).
