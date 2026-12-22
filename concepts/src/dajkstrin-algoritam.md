---
title: Dijkstra's algorithm
serbian: Dajkstrin algoritam
summary: Najjeftiniji put kroz mrežu: iz gomile uvek izađe najjeftinije poznato mesto, i od tada je njegova cena konačna.
related: pretraga-u-sirinu, binaryheap, reverse, pohlepni-izbor, kretanje-po-mrezi, dinamicko-programiranje
---
## Čemu služi

Data je mreža mesta povezanih vezama, i svaka veza ima cenu. Traži se najjeftiniji put od početka do nekog mesta. [Pretraga u širinu](pojam:pretraga-u-sirinu) to rešava samo kad sve veze koštaju isto. Dajkstrin algoritam (Edsger Dijkstra, 1959) radi za bilo koje cene koje **nisu negativne**.

## Ideja

Za svako mesto se pamti najmanja do sada nađena cena. Mesta koja čekaju stoje u gomili. Ponavlja se:

1. Uzmi mesto sa najmanjom cenom.
2. Ta cena je konačna.
3. Za svakog suseda proveri da li je put preko ovog mesta jeftiniji od dosadašnjeg. Ako jeste, upiši novu cenu i stavi ga u gomilu.

Mreža sa četiri mesta: A–B košta 4, A–C košta 1, C–B košta 2, B–D košta 5.

```niz
početak          | [A]:0 B:∞ C:∞ D:∞
izlazi A (0)     | {A}:0 (B):4 (C):1 D:∞
izlazi C (1)     | {A}:0 (B):3 {C}:1 D:∞
izlazi B (3)     | {A}:0 {B}:3 {C}:1 (D):8
izlazi D (8)     | {A}:0 {B}:3 {C}:1 {D}:8
```

Cena za B je prvo bila 4, a preko C je popravljena na 3 pre nego što je B izašlo iz gomile.

## Kod

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

/// `roads[a]` su parovi (susedno mesto, cena). Vraća cenu do svakog mesta.
fn cheapest(roads: &[Vec<(usize, u32)>], start: usize) -> Vec<Option<u32>> {
    let mut best = vec![None; roads.len()];
    best[start] = Some(0);
    let mut heap = BinaryHeap::from([Reverse((0, start))]);

    while let Some(Reverse((cost, place))) = heap.pop() {
        if best[place].is_some_and(|known| cost > known) {
            continue; // zastareo zapis, već je nađeno bolje
        }
        for &(next, price) in &roads[place] {
            let total = cost + price;
            if best[next].is_none_or(|known| total < known) {
                best[next] = Some(total);
                heap.push(Reverse((total, next)));
            }
        }
    }
    best
}

// 0 = A, 1 = B, 2 = C, 3 = D; mesto 4 nije povezano
let roads = vec![
    vec![(1, 4), (2, 1)],
    vec![(0, 4), (2, 2), (3, 5)],
    vec![(0, 1), (1, 2)],
    vec![(1, 5)],
    vec![],
];
assert_eq!(
    cheapest(&roads, 0),
    [Some(0), Some(3), Some(1), Some(8), None]
);
```

[BinaryHeap](pojam:binaryheap) daje najveći element, pa je cena umotana u [Reverse](pojam:reverse). Cena mora da bude **prva** u paru, jer se parovi porede redom po članovima.

## Zašto je prvi izlazak konačan

Neka mesto X izlazi sa cenom 7. Svaki drugi put do X mora u nekom trenutku da izađe iz završenog dela, i to kroz mesto koje još čeka u gomili. Ono košta bar 7, jer bi inače izašlo pre X. Ostatak puta ne može da pojeftini, jer negativnih cena nema. Dakle nijedan drugi put nije jeftiniji od 7.

Argument stoji na rečima „ne može da pojeftini“. Sa jednom negativnom vezom više ne važi, i algoritam može da vrati pogrešnu cenu bez ikakvog upozorenja. Za negativne cene postoje drugi postupci, na primer Belman–Fordov.

## Zastareli zapisi

Iz sredine gomile element ne može da se izbaci niti promeni. Kad se nađe bolja cena, doda se nov zapis, a stari ostane. Kasnije izađe sa cenom većom od upisane, i tada se preskoči. Bez te provere odgovor bi i dalje bio tačan, ali bi se susedi istog mesta obrađivali više puta.

## Složenost

Za n mesta i m veza u gomilu uđe najviše m zapisa, pa je vreme O(m log m), a memorija O(n + m). U tabeli m × n svako polje ima najviše četiri suseda, i to postaje O(m · n log(m · n)).

Ako treba samo jedno mesto, sme da se stane čim **ono izađe** iz gomile. Nije dovoljno da je u nju ušlo: upisana cena tada još može da se popravi.

## Kada ne treba

- **Sve cene iste:** pretraga u širinu daje isto, bez logaritma.
- **Nema povratka:** ako se veze mogu poređati tako da sve vode unapred, dovoljna je petlja. U zadatku [Minimum Path Sum](problem:0064#dajkstra) se ide samo udesno i nadole, pa je [jedan red tabele](pojam:jedan-red-tabele) višestruko brži. Da su dozvoljena sva četiri smera, petlja ne bi radila, a ovaj algoritam bi, uz dva nova suseda.

## Na šta paziti

- Beskonačna cena kao `u32::MAX` ume da se prelije čim joj se nešto doda. `Option`, kao u primeru, tu grešku ne dozvoljava.
- Brojevi u `f64` nemaju potpun poredak, pa ne mogu pravo u `BinaryHeap`. Cene treba pretvoriti u cele brojeve, ili napisati sopstveni tip sa `total_cmp`.
- Ako treba i sam put, uz cenu se pamti i prethodno mesto, pa se put čita unazad od cilja.
