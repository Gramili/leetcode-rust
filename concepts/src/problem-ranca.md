---
title: Knapsack
serbian: Problem ranca
summary: Od predmeta sa zadatom težinom treba popuniti ranac. Tabela po popunjenosti zamenjuje isprobavanje svih izbora, a smer petlje određuje da li se predmet troši.
related: dinamicko-programiranje, kombinacije, vracanje-unazad, odsecanje, pomeranje-bitova, cetiri-kvadrata
---
## Šta je

Imaš ranac određene nosivosti i predmete sa zadatim težinama. Pitanja se razlikuju, ali im je oblik isti:

- da li ranac može da se popuni **tačno**;
- na koliko načina;
- koji su to načini;
- koliko najviše vredi ono što staje, ako predmeti imaju i vrednost.

Isti zadatak se često krije iza drugih reči: plaćanje kovanicama, deljenje niza na dva dela sa jednakim zbirom, kombinacije sa traženim zbirom. Prepoznaje se po tome što se **nešto bira, a važan je samo zbir izabranog**.

## Zašto ne isprobati sve

Za `n` predmeta izbora ima 2 na `n`. Većina njih, međutim, vodi u isto stanje: ako su uzeti predmeti od 3 i 4, ili samo onaj od 7, u rancu je 7. Za ono što sledi nije bitno kako se do 7 došlo.

Različitih popunjenosti ima samo onoliko kolika je nosivost, i jedna više. Zato je dovoljno za svaku zapamtiti odgovor. To je [dinamičko programiranje](pojam:dinamicko-programiranje) sa tabelom po zbiru.

## Osnovni oblik

Polje `s` govori da li zbir `s` može da se napravi. Na početku može samo nula, tako što se ne uzme ništa. Zatim se uvodi predmet po predmet:

```rust
/// Da li neki od brojeva, svaki najviše jednom, daju tačno target.
fn can_fill(weights: &[usize], target: usize) -> bool {
    let mut can = vec![false; target + 1];
    can[0] = true;
    for &w in weights {
        // Naniže: can[s - w] je još stanje bez ovog predmeta.
        for s in (w..=target).rev() {
            can[s] |= can[s - w];
        }
    }
    can[target]
}

assert!(can_fill(&[3, 4, 9], 7));
assert!(!can_fill(&[3, 4, 9], 8));
assert!(!can_fill(&[3], 6)); // trojka je samo jedna
```

Tabela posle svakog predmeta, sa jedinicom tamo gde je zbir dostižan:

```niz
zbir     | 0 1 2 3 4 5 6 7
početak  | {1} _ _ _ _ _ _ _
predmet 3 | 1 _ _ {1} _ _ _ _
predmet 4 | 1 _ _ 1 {1} _ _ {1}
```

Vreme je O(n · t) za nosivost `t`, a memorija O(t).

## Smer petlje odlučuje sve

Ovo je najvažnija stvar u celoj temi. Pri računanju polja `s` čita se polje `s − w`:

- **zbir opada**: polje `s − w` još nije menjano u ovom krugu, pa predmeta `w` u njemu nema. Svaki predmet se troši **najviše jednom**.
- **zbir raste**: polje `s − w` je malopre dopunjeno i možda već sadrži `w`. Isti predmet može da uđe **koliko god puta treba**.

```rust
fn reach(target: usize, w: usize, sums: impl Iterator<Item = usize>) -> Vec<usize> {
    let mut can = vec![false; target + 1];
    can[0] = true;
    for s in sums {
        can[s] |= can[s - w];
    }
    (0..=target).filter(|&s| can[s]).collect()
}

// Jedan predmet težine 3, nosivost 10.
assert_eq!(reach(10, 3, (3..=10).rev()), [0, 3]);
assert_eq!(reach(10, 3, 3..=10), [0, 3, 6, 9]);
```

Prvi oblik se zove ranac 0/1, a drugi neograničeni ranac. Oba su na delu u susednim zadacima: [Combination Sum](problem:0039#tabela) ide naviše, a [Combination Sum II](problem:0040#tabela) naniže. Zadatak [Partition Equal Subset Sum](problem:0416#tabela) ispod svakog reda crta i pogrešan, onaj koji bi nastao da petlja ide naviše.

U neograničenom obliku se često traži i **najmanji broj predmeta**. Tada u polju stoji taj broj, a `|=` postaje najmanje od `1 + polje[s − w]`. Tako radi [tabela](problem:0279#tabela) u zadatku Perfect Squares, gde su predmeti kvadrati, a u opštem obliku [tabela](problem:0322#tabela) u zadatku Coin Change. Tamo se vidi i da petlja naviše može da se podeli na delove dužine `w`: unutar dela nijedno polje ne čita drugo, pa procesor obrađuje više zbirova odjednom.

Kad svakog predmeta ima određen broj, ide se naniže, a u unutrašnjoj petlji se proba jedan primerak, dva, tri i tako dalje.

## Redosled petlji: kombinacije ili nizovi

Kod brojanja je bitno i koja je petlja spolja.

```rust
/// Predmeti spolja: broji kombinacije.
fn combinations(coins: &[usize], target: usize) -> u64 {
    let mut ways = vec![0; target + 1];
    ways[0] = 1;
    for &c in coins {
        for s in c..=target {
            ways[s] += ways[s - c];
        }
    }
    ways[target]
}

/// Zbir spolja: broji nizove, dakle i različite redoslede.
fn sequences(coins: &[usize], target: usize) -> u64 {
    let mut ways = vec![0; target + 1];
    ways[0] = 1;
    for s in 1..=target {
        ways[s] = coins.iter().filter(|&&c| c <= s).map(|&c| ways[s - c]).sum();
    }
    ways[target]
}

assert_eq!(combinations(&[1, 2], 4), 3); // 1111, 112, 22
assert_eq!(sequences(&[1, 2], 4), 5); // i 121 i 211
```

Kad su predmeti spolja, svi primerci prvog se dodaju pre drugog, pa svaki izbor ima samo jedan redosled. Kad je spolja zbir, na svako mesto može da dođe bilo koji predmet. O toj razlici govori stranica [Kombinacije](pojam:kombinacije), a zadatak [Combination Sum IV](problem:0377#zadatak) pokazuje obe tabele jednu ispod druge.

Kad svaki predmet sme najviše jednom, i brojanje ide naniže, ili čita iz kopije reda. Zadatak [Target Sum](problem:0494#podskup) tako broji upise znakova plus i minus: brojevi sa minusom čine grupu čiji se zbir zna unapred. Predmet težine nula tu udvostruči svako polje, jer izbor sa njim i izbor bez njega imaju isti zbir.

## Cela tabela u jednom broju

Kad je odgovor samo da ili ne, polje tabele je jedan bit. Dodavanje predmeta težine `w` svim zbirovima odjednom je tada pomeranje za `w` mesta:

```rust
let mut can = 1_u64; // samo zbir 0
for w in [3, 4, 9] {
    can |= can << w;
}
let sums: Vec<u32> = (0..64).filter(|s| (can >> s) & 1 == 1).collect();
assert_eq!(sums, [0, 3, 4, 7, 9, 12, 13, 16]);
```

Pomeranje čita staru vrednost u celini, pa se predmet troši jednom, kao kod petlje naniže. Jedna mašinska instrukcija zameni do 64 koraka. Ograničenje je da zbir stane u tip, dakle do 63 za `u64`. Za veće zbirove se bitovi rasporede u više reči; tako radi [izabrano rešenje](problem:0416#bitovi) za deljenje brojeva na dva jednaka dela. Više na stranici [Pomeranje bitova](pojam:pomeranje-bitova).

## Najveća vrednost

Kad predmeti imaju i vrednost, u polju stoji najbolja vrednost za tu popunjenost, a `|=` postaje `max`:

```rust
/// Parovi (težina, vrednost), svaki najviše jednom.
fn best_value(items: &[(usize, u32)], capacity: usize) -> u32 {
    let mut best = vec![0; capacity + 1];
    for &(w, v) in items {
        for s in (w..=capacity).rev() {
            best[s] = best[s].max(best[s - w] + v);
        }
    }
    best[capacity]
}

let items = [(6, 60), (5, 48), (5, 48)];
assert_eq!(best_value(&items, 10), 96); // dva puta po 5
```

Primer pokazuje i zašto [pohlepni izbor](pojam:pohlepni-izbor) nije dovoljan. Predmet od 6 najviše vredi po jedinici težine, ali kad se on uzme, u ostatak od 4 ne staje ništa.

## Dva ograničenja

Kad predmet troši i težinu i zapreminu, tabela dobija još jednu dimenziju, a sve ostalo je isto. Unazad se ide po obe:

```rust
/// Najviše predmeta uz granice za težinu i zapreminu.
fn most_items(items: &[(usize, usize)], weight: usize, volume: usize) -> u32 {
    let mut best = vec![vec![0; volume + 1]; weight + 1];
    for &(w, v) in items {
        for a in (w..=weight).rev() {
            for b in (v..=volume).rev() {
                best[a][b] = best[a][b].max(best[a - w][b - v] + 1);
            }
        }
    }
    best[weight][volume]
}

// Najlakši po zbiru obe mere, (1, 1), ovde samo smeta.
assert_eq!(most_items(&[(1, 1), (3, 0), (0, 3)], 3, 3), 2);
```

Polja ima koliko je proizvod granica, pa ih vredi izraziti u krupnijim jedinicama. Zadatak: [Ones and Zeroes](problem:0474#unazad).

## Kad se traže sami izbori

Tabela lako odgovara „da li“ i „koliko“. Za spisak svih izbora postoje dva puta:

- u polju čuvati spiskove umesto brojeva. Jednostavno je, ali se prave i izbori za sve manje zbirove;
- u polju čuvati samo da ili ne, pa izbore naći [vraćanjem unazad](pojam:vracanje-unazad) koje u tabeli proverava da li grana uspeva. To je [odsecanje](pojam:odsecanje) bez ijednog promašaja.

Razlika je izmerena u zadatku [Combination Sum](problem:0039#poredjenje).

## Kada ne pomaže

Vreme O(n · t) zavisi od **vrednosti** broja `t`, a ne od njegove dužine. Za nosivost 40 to je sitnica, a za 10 na 12 tabela ne staje u memoriju. Zato se za ovakve algoritme kaže da su pseudopolinomijalni.

Tabela ne pomaže ni kad težine nisu celi brojevi, jer tada popunjenost ne može da bude redni broj polja.

Uz malo predmeta i ogromnu nosivost bolje je isprobavanje sa odsecanjem, ili podela predmeta na dve polovine čiji se zbirovi posle upare.

## Zamke

- **Pogrešan smer petlje.** Program radi i daje uverljive, ali pogrešne brojeve. Proveri na jednom predmetu: `[3]` i zbir 6.
- **Zaboravljena nula.** Bez `can[0] = true` odnosno `ways[0] = 1` cela tabela ostane prazna.
- **Predmet teži od ranca.** Opseg `w..=target` je tada prazan, pa je sve u redu. Kad se ide preko oduzimanja tipa `usize`, `s − w` bi prekinulo program.
- **Prekoračenje.** Broj načina raste brzo. Za veće ulaze treba `u64` ili račun po modulu.
