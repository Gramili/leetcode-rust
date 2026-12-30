---
title: Binary lifting
serbian: Skokovi po stepenima dvojke
summary: Kad svako stanje vodi u tačno jedno sledeće, iz tabele za jedan korak se napravi tabela za dva, pa za četiri, osam... Bilo koji broj koraka se sastavi od nekoliko takvih skokova.
related: udvostrucavanje, brzo-stepenovanje, ciklus-i-korak, stepenovanje-matrice, memoizacija, binarni-zapis
---
## Ideja

Zamisli mesta od kojih svako pokazuje na jedno sledeće: zaposleni na svog šefa, polje na polje na koje se skače, stanje mašine na stanje posle jednog otkucaja. Pitanje je gde se stigne posle k koraka. Hodanje traži k koraka, a k ume da bude milijarda.

Tabela za jedan korak već postoji. Tabela za **dva** koraka se dobije iz nje: napravi korak, pa još jedan odande. Iz tabele za dva na isti način nastane tabela za četiri, pa za osam:

```niz
mesto         | 0 1 2 3 4 5
posle 1 korak | [3] 0 1 5 2 4
posle 2       | 5 [3] 0 4 1 2
posle 4       | 2 4 [5] 1 3 0
```

Drugi red se čita ovako: iz 0 se jednim korakom stigne u 3, a iz 3 u 5, pa u redu za dva koraka ispod 0 piše 5. Za milijardu koraka je dovoljno 30 tabela.

## Zašto je tačno

Dve stvari moraju da važe:

- **Korak zavisi samo od mesta**, a ne i od toga koliko je koraka već napravljeno. Zato dva puta po četiri koraka daje isto što i osam.
- **Svaki broj je zbir različitih stepena dvojke.** 13 = 8 + 4 + 1, što se vidi iz [binarnog zapisa](pojam:binarni-zapis) `1101`. Skokovi dužine 8, 4 i 1 zajedno čine 13 koraka, i to bilo kojim redom, jer su svi sastavljeni od istog koraka.

```rust
/// Gde se stigne iz mesta `from` posle k koraka.
fn after_steps(next: &[usize], from: usize, mut k: u64) -> usize {
    let mut jump = next.to_vec(); // skok dužine 1
    let mut at = from;
    while k > 0 {
        if k % 2 == 1 {
            at = jump[at]; // skok ove dužine ulazi u zbir
        }
        // dvostruko duži skok: dva ista jedan za drugim
        jump = jump.iter().map(|&middle| jump[middle]).collect();
        k /= 2;
    }
    at
}

let next = [3, 0, 1, 5, 2, 4];
assert_eq!(after_steps(&next, 0, 1), 3);
assert_eq!(after_steps(&next, 0, 4), 2);
assert_eq!(after_steps(&next, 0, 1_000_000_000), 2);
```

Ovo je isto što i [brzo stepenovanje](pojam:brzo-stepenovanje), samo što se umesto broja množi ceo korak sa samim sobom. Kad je korak matrica, isti postupak se zove [stepenovanje matrice](pojam:stepenovanje-matrice).

## Uz skok može da ide i zbir

Često nije važno samo gde se stiglo, nego i koliko je usput skupljeno. Tada tabela pamti dva broja, a kod udvostručavanja se zbirovi saberu. U zadatku [Count The Repetitions](problem:0466#udvostrucavanje) je dovoljan i jedan broj: koliko se slova uzme u jednoj kopiji reči. Novo mesto je tada staro mesto plus taj broj, u krug.

```rust
/// Koliko se ukupno skupi za k koraka, kad iz mesta p korak vodi na
/// next[p] i donosi gain[p].
fn collected(next: &[usize], gain: &[u64], mut k: u64) -> u64 {
    let mut jump: Vec<(usize, u64)> =
        next.iter().copied().zip(gain.iter().copied()).collect();
    let (mut at, mut total) = (0, 0);
    while k > 0 {
        if k % 2 == 1 {
            total += jump[at].1;
            at = jump[at].0;
        }
        jump = jump
            .iter()
            .map(|&(middle, first)| (jump[middle].0, first + jump[middle].1))
            .collect();
        k /= 2;
    }
    total
}

// 0 → 1 → 2 → 1 → 2 ... donosi 5, pa naizmenično 1 i 10
assert_eq!(collected(&[1, 2, 1], &[5, 1, 10], 4), 5 + 1 + 10 + 1);
```

## Mnogo pitanja nad istim koracima

Prava korist dolazi kad se pita mnogo puta. Sve tabele se tada **sačuvaju**, i svako pitanje „gde je mesto p posle k koraka“ košta najviše jedan skok po tabeli. Najpoznatiji primer je predak k nivoa iznad u stablu:

```rust
/// up[j][v]: predak čvora v, 2^j nivoa iznad. Koren pokazuje na sebe.
fn build(parent: &[usize], levels: usize) -> Vec<Vec<usize>> {
    let mut up = vec![parent.to_vec()];
    for j in 1..levels {
        let half = &up[j - 1];
        up.push(half.iter().map(|&middle| half[middle]).collect());
    }
    up
}

fn ancestor(up: &[Vec<usize>], v: usize, k: usize) -> usize {
    let used = (0..up.len()).filter(|j| k >> j & 1 == 1);
    used.fold(v, |at, j| up[j][at])
}

// lanac 5 → 4 → 3 → 2 → 1 → 0
let up = build(&[0, 0, 1, 2, 3, 4], 3);
assert_eq!(ancestor(&up, 5, 3), 2);
assert_eq!(ancestor(&up, 5, 5), 0);
assert_eq!(ancestor(&up, 2, 7), 0); // preko korena se ne ide
```

Isti spisak tabela služi i za **traženje granice**: koliko se najviše koraka sme napraviti a da neki uslov još važi. Kreće se od najdužeg skoka, i skok se prihvati samo ako uslov posle njega još važi. To je [binarna pretraga](pojam:binarna-pretraga) po broju koraka.

## Cena

Za n mesta i najviše K koraka priprema traje O(n log K), a jedno pitanje O(log K). Ako se čuvaju sve tabele, zauzimaju O(n log K) memorije. Za jedno pitanje je dovoljna samo poslednja, dakle O(n).

## Ili traženje kruga

Kad je mesta konačno mnogo, hod se pre ili kasnije [zatvori u krug](pojam:ciklus-i-korak), i veliki broj koraka može da se preskoči deljenjem. Koje je bolje?

- **Jedno pitanje iz jednog početka:** krug. Obilazi samo mesta na koja se stvarno stiže, a ovde se tabela pravi za sva.
- **Mnogo pitanja iz raznih početaka:** skokovi. Priprema se plati jednom, a mesto u krugu nije potrebno tražiti.
- **Hod koji se završava** (stablo, lista): kruga nema, pa ostaju skokovi.

## Zamke

- **Zauzimanje cele tabele odjednom.** Nova tabela mora da se računa iz cele stare. Ako se upisuje u isti niz, kasnija mesta čitaju već udvostručene vrednosti.
- **Mesto sa kog nema dalje.** Neka pokazuje na sebe ili na posebno, dodato mesto. Inače svako čitanje traži proveru.
- **Zbir koji raste.** Uz skokove dužine 2ᵏ i zbirovi rastu, i poslednja tabela ume da bude i dvostruko veća od potrebne. Tip bira ona, a ne odgovor.
- **Korak koji zavisi od vremena.** Ako pravilo nije isto u svakom koraku, dva puta po četiri nije osam, i metoda ne važi.
