---
title: Bitmask DP
serbian: Dinamičko programiranje nad podskupovima
summary: Umesto svih redosleda pamti se samo koji su elementi već upotrebljeni, i po potrebi koji je bio poslednji. Skup je broj, pa je tabela običan niz.
related: bitmaska, dinamicko-programiranje, podskupovi, permutacije, gosperov-postupak, memoizacija, vracanje-unazad, simetrija
---
## Čemu služi

Neki zadaci traže da se stvari poređaju ili rasporede: kojim redom obići mesta, koji posao kome dati, na koliko načina nešto može da se poveže. Redosleda ima n!, i već za 15 stvari to je preko bilion.

Često, međutim, nije važno **kojim** su redom prve stvari potrošene, nego samo **koje** su to bile. Tada svi redosledi iste grupe mogu da se spoje u jedno stanje. Skupova ima 2ⁿ, a za 15 stvari je to 32.768.

Skup se zapisuje kao [bitmaska](pojam:bitmaska), pa je tabela običan niz: maska je indeks.

## Pitanje kojim se stanje nalazi

Zamislimo da je deo posla urađen, i da neko drugi treba da ga nastavi. Šta mora da zna?

- Ako je dovoljno „ovo je već potrošeno“, stanje je samo skup.
- Ako nastavak zavisi i od mesta na kom se stalo, stanje je par: skup i poslednji element.

Sve ostalo sme da se zaboravi. Ako nešto što je zaboravljeno ipak utiče na nastavak, stanje je premalo i odgovor nije tačan.

## Oblik 1: samo skup

Tri radnika i tri posla. Zna se koliko svaki posao košta kod svakog radnika, a traži se najjeftinija podela, po jedan posao svakom. Radnici se uzimaju redom, pa se iz veličine skupa vidi ko je sledeći:

```rust
/// cost[radnik][posao]; svaki radnik dobija tačno jedan posao.
fn cheapest(cost: &[Vec<u32>]) -> u32 {
    let n = cost.len();
    // best[done]: najmanja cena da prvi radnici urade baš poslove iz done
    let mut best = vec![u32::MAX; 1 << n];
    best[0] = 0;
    for done in 0..(1_usize << n) - 1 {
        let worker = done.count_ones() as usize;
        for job in 0..n {
            if done >> job & 1 == 0 {
                let next = done | 1 << job;
                best[next] = best[next].min(best[done] + cost[worker][job]);
            }
        }
    }
    best[(1 << n) - 1]
}

let cost = vec![vec![9, 2, 7], vec![6, 4, 3], vec![5, 8, 1]];
// 2 za prvog, 6 za drugog, 1 za trećeg
assert_eq!(cheapest(&cost), 9);
```

Za ovaj zadatak postoji i brži postupak (mađarski algoritam, O(n³)). Oblik sa skupom je kraći, i lako prima dodatna pravila.

Isto važi i kad se elementi dele u **jednake grupe** koje se pune jedna po jedna. Zbir skupa podeljen veličinom grupe daje količnik, broj punih grupa, i ostatak, koliko je u započetoj. Zato raspored po grupama ne ulazi u stanje. Dokaz i slika su u zadatku [Matchsticks to Square](problem:0473#podskupovi).

## Oblik 2: skup i poslednji element

Kad cena sledećeg koraka zavisi od mesta na kom se stoji, u stanje ulazi i ono. Najkraći put koji jednom obiđe sva mesta:

```rust
/// Najkraći put kroz sva mesta, sa bilo kojim početkom i krajem.
fn shortest_tour(dist: &[Vec<u32>]) -> u32 {
    let n = dist.len();
    let far = u32::MAX;
    let mut best = vec![vec![far; n]; 1 << n];
    for start in 0..n {
        best[1 << start][start] = 0;
    }
    for seen in 1..1_usize << n {
        for last in 0..n {
            if best[seen][last] == far {
                continue; // last nije u skupu
            }
            for next in 0..n {
                if seen >> next & 1 == 0 {
                    let total = best[seen][last] + dist[last][next];
                    let slot = &mut best[seen | 1 << next][next];
                    *slot = total.min(*slot);
                }
            }
        }
    }
    *best[(1 << n) - 1].iter().min().unwrap()
}

let points = [0_u32, 10, 3, 7]; // mesta na jednoj ulici
let dist: Vec<Vec<u32>> = points
    .iter()
    .map(|a| points.iter().map(|b| a.abs_diff(*b)).collect())
    .collect();
assert_eq!(shortest_tour(&dist), 10);
```

Isti oblik broji puteve kad se umesto najmanjeg uzme zbir. Tako radi [Android Unlock Patterns](problem:0351#stanja). Uzorci 1 → 2 → 5 i 2 → 1 → 5 imaju iste tačke i isti kraj, pa se od tog mesta broje zajedno. Od 389.497 uzoraka ostaju najviše 2.304 stanja.

## Kad redosled nije zadat, ali pomaže

Ponekad se traži **podela na grupe**, a ne redosled. U zadatku [Optimal Account Balancing](problem:0465#redosled) ljude treba podeliti u što više grupa sa zbirom nula. Umesto da se bira cela grupa, ljudi se zamisle u redu i broji se koliko puta je zbir do tada nula. Tada je dovoljno znati ko je ušao poslednji, i O(3ⁿ) postaje O(n · 2ⁿ).

U igri je stanje skup već potrošenih poteza. U zadatku [Can I Win](problem:0464#tabela_u_bitovima) tabela sadrži samo „pobeda“ ili „poraz“, pa 64 susedna skupa staju u jednu reč i računaju se zajedno.

## Kojim redom se popunjava

Korak uvek **dodaje** element, a dodavanje bita povećava broj. Zato je dovoljna obična petlja od najmanje maske ka najvećoj: kad se neka pročita, sve iz kojih se u nju stiže su već obrađene.

```niz
maska | (001) (010) 011 (100) 101 110 {111}
veličina | 1 1 2 1 2 2 3
```

Drugi ispravan redosled je po veličini skupa. Potreban je kad se staje na određenoj veličini, ili kad se rezultat sabira po veličinama. Sve maske iste veličine daje [Gosperov postupak](pojam:gosperov-postupak).

## Zašto je tačno

Za svaki redosled se posmatra stanje posle svakog koraka. Ako dva redosleda dođu u isto stanje, imaju iste moguće nastavke, po istoj ceni. Zato:

- kod **najmanje cene** je dovoljno zadržati jeftiniji, jer ga skuplji ni jednim nastavkom ne može da prestigne;
- kod **brojanja** se njihovi brojevi saberu, jer svaki nastavak važi za svaki od njih.

## Složenost

| stanje | stanja | vreme |
|---|---|---|
| skup | 2ⁿ | O(n · 2ⁿ) |
| skup i poslednji | n · 2ⁿ | O(n² · 2ⁿ) |

Memorija je ono što prva stane. Za n = 20 i drugi oblik je to 21 milion polja, oko 84 MB sa po četiri bajta. Za n = 25 bi bilo preko 3 GB.

## Kada ne pomaže

- **Elemenata je preko dvadesetak.** Tabela ne staje u memoriju. Tada se traži približno rešenje, ili posebno svojstvo zadatka.
- **Stanja se skoro ne ponavljaju.** U zadatku [N-Queens II](problem:0052#pamcenje) u stanje ulaze i dijagonale, pa se retko dva rasporeda poklope. Pamćenje tu samo troši vreme.
- **Redosleda je malo.** Za tri ili četiri elementa je [vraćanje unazad](pojam:vracanje-unazad) brže, jer nema tabelu koju prvo mora da napravi.
- **Red uopšte nije važan, a ni pravila između elemenata.** Za najveću vrednost uz ograničenu težinu služi [ranac](pojam:problem-ranca), čija tabela ide po težini, a ne po skupovima.

## Zamke

- **Prazan skup.** Kod prvog oblika je on početak i ima vrednost 0. Kod drugog nema poslednji element, pa se kreće od skupova sa jednim.
- **Nedostižno stanje.** Kod najmanje cene mora da se razlikuje od nule. Sabiranje sa najvećom vrednošću tipa se preliva, pa ga treba preskočiti pre sabiranja.
- **Tip maske.** `1 << n` je `i32` ako ništa drugo ne određuje tip, a indeks mora da bude `usize`. Zato u petljama piše `1_usize << n`.
