---
title: Coordinate compression
serbian: Sažimanje koordinata
summary: Umesto svih mogućih vrednosti na osi gledaju se samo one koje se stvarno pojavljuju, jer se između njih ništa ne menja.
related: intervali, pokretna-linija, matrica, binarna-pretraga, dedup, partition-point, prefiksni-zbirovi, inverzije
---
## Ideja

Koordinate umeju da idu do milijarde, a da ih u ulazu ima desetak. Tabela sa milijardu mesta ne dolazi u obzir, ali nije ni potrebna: **između dve susedne vrednosti iz ulaza se ništa ne dešava**. Dovoljno je zato poređati vrednosti koje postoje, i raditi sa njihovim rednim brojevima.

```niz
u ulazu               | 900 7 40 7 5000
uređeno, bez ponavljanja | 7:0 40:1 900:2 5000:3
redni brojevi ulaza   | 2 0 1 0 3
```

Redosled je ostao isti: što je bilo manje, i dalje je manje. Izgubljena su samo rastojanja, a njih čuva uređeni spisak.

```rust
fn compress(values: &[i32]) -> (Vec<i32>, Vec<usize>) {
    let mut known = values.to_vec();
    known.sort_unstable();
    known.dedup();
    let ranks = values
        .iter()
        .map(|v| known.binary_search(v).unwrap())
        .collect();
    (known, ranks)
}

let (known, ranks) = compress(&[900, 7, 40, 7, 5000]);
assert_eq!(known, [7, 40, 900, 5000]);
assert_eq!(ranks, [2, 0, 1, 0, 3]);
```

Redni broj se nalazi [binarnom pretragom](pojam:binarna-pretraga), a ponavljanja uklanja [dedup](pojam:dedup), pa je ceo posao O(n log n).

## Vrednosti ili delovi između njih

Ovo je mesto gde se najčešće pogreši. Od k različitih vrednosti se dobija:

- **k mesta**, kad se pita nešto o samim vrednostima (koliko puta, koja je po redu);
- **k − 1 delova između njih**, kad se meri dužina ili površina.

Delovi nisu iste širine, pa se pri sabiranju svaki množi svojom pravom širinom. Ukupna dužina koju pokriva nekoliko opsega:

```rust
fn covered(ranges: &[(i64, i64)]) -> i64 {
    let mut edges: Vec<i64> = ranges.iter().flat_map(|r| [r.0, r.1]).collect();
    edges.sort_unstable();
    edges
        .windows(2)
        .filter(|w| ranges.iter().any(|r| r.0 <= w[0] && w[1] <= r.1))
        .map(|w| w[1] - w[0]) // prava širina, a ne 1
        .sum()
}

assert_eq!(covered(&[(0, 10), (5, 1_000_000_000)]), 1_000_000_000);
assert_eq!(covered(&[(0, 3), (10, 12)]), 5);
```

Svaki deo je ili ceo pokriven ili ceo prazan, jer bi ivica koja ga preseca bila u spisku. Ponovljene ivice daju deo širine 0, koji ne dodaje ništa, pa ovde `dedup` nije ni potreban.

## Dve ose

U ravni se svaka osa sažima **posebno**. Od k pravougaonika nastaje najviše 2k ivica po osi, dakle mreža od oko 4k² polja, i svako je celo unutra ili celo napolju. Zadatak [Rectangle Area](problem:0223#polja) to radi za dva pravougaonika, sa najviše devet polja, i tu se lepo vidi zašto se zajednički deo ne broji dvaput.

Tamo je direktna formula kraća i brža. Mreža dobija na vrednosti tek kad je pravougaonika više, jer formula za presek tada traži sve podskupove.

## Srodni postupci

- [Pokretna linija](pojam:pokretna-linija) ide kroz iste te ivice redom, ali umesto da za svaki deo pita sve opsege, pamti koji su trenutno otvoreni. Za mnogo opsega je brža. Zadatak [The Skyline Problem](problem:0218#gruba_sila) kreće baš od zapažanja da se visina menja samo na ivicama.
- [Prefiksni zbirovi](pojam:prefiksni-zbirovi) nad sažetim mestima brzo odgovaraju na pitanje koliko vrednosti je u nekom opsegu.

## Na šta paziti

- **Upit van spiska.** Ako se kasnije pita za vrednost koje nije bilo u ulazu, `binary_search` vrati `Err`. Ili se i upiti unapred dodaju u spisak, ili se mesto traži sa [partition_point](pojam:partition-point).
- **Uključen kraj.** Kod celih brojeva opseg `[3, 5]` pokriva tri broja. Zgodno ga je pretvoriti u `[3, 6)`, pa širine računati kao i svuda.
- **Rastojanja su nestala.** Dva susedna redna broja mogu da budu udaljena milijardu. Sve što zavisi od razdaljine mora da se vrati na prave vrednosti.
- **Kad nema uštede.** Ako su vrednosti već male (na primer dani u godini), običan niz je jednostavniji i brži.
