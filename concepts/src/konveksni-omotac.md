---
title: Convex hull
serbian: Konveksni omotač
summary: Najmanji konveksan poligon koji sadrži sve tačke, kao gumica zategnuta oko eksera; pravi se uređivanjem i jednim prolazom u svakom smeru.
related: vektorski-proizvod, sortiranje, monotoni-stek, stek, pohlepni-izbor
---
## Šta je

Zabodi eksere u dasku i zategni gumicu oko svih. Oblik koji ona napravi je **konveksni omotač**. Neki ekseri su na njoj, a ostali unutra.

Oblik je konveksan kad duž između bilo koje dve njegove tačke ostaje u njemu, dakle kad nema udubljenja. Omotač je najmanji takav oblik koji sadrži sve tačke.

Koristi se kad od mnogo tačaka treba samo spoljna granica: okvir oko grupe mesta na mapi, najudaljeniji par tačaka, brza provera da li se dva oblika uopšte mogu dodirnuti.

## Monotoni lanac

Najjednostavniji brz postupak ima dva koraka:

1. **Uredi tačke** po x, a na istom x po y.
2. **Prođi sleva udesno** i gradi donju polovinu. Pre dodavanja nove tačke izbaci sa kraja svaku preko koje bi se skrenulo udesno. Zatim isto uradi zdesna ulevo za gornju polovinu.

Kako se skreće, kaže znak [vektorskog proizvoda](pojam:vektorski-proizvod).

```rust
type Point = (i64, i64);

/// Omotač suprotno od kazaljke, samo krajevi stranica.
fn hull(mut points: Vec<Point>) -> Vec<Point> {
    points.sort_unstable();
    points.dedup();
    if points.len() < 3 {
        return points;
    }
    fn half(points: impl Iterator<Item = Point>) -> Vec<Point> {
        let mut chain: Vec<Point> = Vec::new();
        for p in points {
            while let [.., a, b] = chain[..] {
                let turn = (b.0 - a.0) * (p.1 - b.1) - (b.1 - a.1) * (p.0 - b.0);
                // Levo skretanje ostaje; desno i pravo izbacuju b.
                if turn > 0 {
                    break;
                }
                chain.pop();
            }
            chain.push(p);
        }
        // Poslednja tačka je prva u drugoj polovini.
        chain.pop();
        chain
    }
    let mut all = half(points.iter().copied());
    all.extend(half(points.iter().rev().copied()));
    all
}

let points = vec![(0, 0), (4, 0), (2, 1), (4, 4), (0, 4), (2, 0)];
// (2, 1) je unutra, a (2, 0) na sredini stranice.
assert_eq!(hull(points), [(0, 0), (4, 0), (4, 4), (0, 4)]);
```

## Zašto je tačno

Donja ivica omotača, gledana sleva udesno, skreće samo ulevo. Kad tri tačke na njoj skrenu udesno, srednja leži **iznad** duži koja spaja njene susede. Ona je zato unutra, ili bar nije na donjoj ivici, i može zauvek da se izbaci: nove tačke stižu samo zdesna i ne mogu da je vrate na ivicu.

Izbacivanje sa kraja je isti oblik kao [monotoni stek](pojam:monotoni-stek). Tamo se izbacuje vrednost koju nova zaklanja, a ovde tačka koju nova duž prelazi.

## Koliko košta

| korak | vreme |
|---|---|
| uređivanje | O(n log n) |
| obe polovine | O(n), jer svaka tačka jednom uđe i najviše jednom ispadne |
| memorija | O(n) |

Ako tačke već stižu uređene, ostaje samo linearni deo.

Drugi poznat postupak je **uvijanje**: kreni od krajnje leve tačke i svaki put nađi onu od koje su sve ostale sa iste strane. Traži O(n · h), gde je h broj tačaka na omotaču. Dobar je kad ih je malo, a najgori kad su sve na ivici.

## Tačke na sredini stranice

Jedan znak u uslovu odlučuje šta se sa njima dešava:

- izbaci kad je skretanje **desno ili pravo**: ostaju samo krajevi stranica;
- izbaci samo kad je **desno**: ostaju i tačke na stranicama.

U zadatku [Convex Polygon](problem:0469#omotac) mora drugi oblik. Tamo se pita da li su sva temena na omotaču, a teme na sredini stranice jeste. Prvi oblik bi takav poligon pogrešno odbio.

## Kada ne treba

Kad su tačke već date kao poligon, i pita se samo da li je on konveksan, omotač je suvišan posao. Redosled je tada poznat, pa je dovoljan [jedan prolaz](problem:0469#skretanja) i znak skretanja.

Za pravougaoni okvir, uspravan i vodoravan, dovoljni su najmanji i najveći x i y.

## Zamke

- **Sve tačke na istoj pravoj.** Omotač je tada duž. Kod iznad vrati njena dva kraja, a oblik koji zadržava tačke na stranicama bi ih izbrojao dvaput, u obe polovine.
- **Ponovljene tačke.** Dve iste daju proizvod nula, pa ih ukloni unapred.
- **Prekoračenje.** Množe se razlike koordinata, pa za velike brojeve treba `i64`.
- **Decimalne koordinate.** Skoro ravno mesto može da ispadne i levo i desno, pa broj tačaka na omotaču nije pouzdan.
