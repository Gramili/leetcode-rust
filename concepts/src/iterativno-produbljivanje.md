---
title: Iterative deepening
serbian: Iterativno produbljivanje
summary: Pretraga u dubinu sa granicom dužine koja raste 1, 2, 3… Nalazi najkraći put kao pretraga u širinu, a pamti samo jedan put.
related: pretraga-u-dubinu, pretraga-u-sirinu, vracanje-unazad, odsecanje, rekurzija, graf
---
## Ideja

[Pretraga u dubinu](pojam:pretraga-u-dubinu) troši malo memorije, samo put od početka do tekućeg stanja, ali prvi put koji nađe nije najkraći. [Pretraga u širinu](pojam:pretraga-u-sirinu) nalazi najkraći, ali drži ceo sloj stanja, i to ume da bude ogromno.

Iterativno produbljivanje uzima ono što je dobro od obe. Pretraga u dubinu dobija granicu: ne ide dalje od L koraka. Prvo se pusti sa L = 1, pa sa L = 2, pa sa 3, i tako dok ne nađe cilj. Prva granica na kojoj uspe je dužina najkraćeg puta.

```niz
granica 1 | [A] B _ _
granica 2 | [A] B C _
granica 3 | [A] B C {D}
```

Svaka granica kreće ispočetka. Na prvi pogled je to rasipanje, ali nije veliko.

## Zašto ponavljanje nije skupo

Ako svako stanje ima b suseda, granica L obiđe oko bᴸ stanja. Sve ranije granice zajedno obiđu b + b² + … + b^(L−1), što je manje od bᴸ / (b − 1). Za b = 10 ponavljanje dodaje oko 11 %, a za b = 2 udvostruči posao. Poslednja granica uvek košta najviše.

```rust
/// Najmanje koraka od `start` do `goal`, sa pamćenjem samo jednog puta.
fn fewest(next: &[Vec<usize>], start: usize, goal: usize) -> Option<usize> {
    // Da li postoji put od tačno `left` koraka; `cut` kaže da je granica
    // nešto presekla, pa veća granica ima smisla.
    fn dfs(next: &[Vec<usize>], u: usize, goal: usize, left: usize,
           on_path: &mut [bool], cut: &mut bool) -> bool {
        if u == goal {
            return true;
        }
        if left == 0 {
            *cut = true;
            return false;
        }
        for &v in &next[u] {
            if !on_path[v] {
                on_path[v] = true;
                let hit = dfs(next, v, goal, left - 1, on_path, cut);
                on_path[v] = false;
                if hit {
                    return true;
                }
            }
        }
        false
    }

    let mut on_path = vec![false; next.len()];
    on_path[start] = true;
    for limit in 0..next.len() {
        let mut cut = false;
        if dfs(next, start, goal, limit, &mut on_path, &mut cut) {
            return Some(limit);
        }
        if !cut {
            return None; // svi putevi su se završili sami
        }
    }
    None
}

let g = vec![vec![1, 2], vec![3], vec![3], vec![4], vec![]];
assert_eq!(fewest(&g, 0, 4), Some(3));
assert_eq!(fewest(&g, 4, 0), None);
```

## Kraj kad puta nema

Ako granica nije presekla nijedan put, svi putevi bez ponavljanja su se završili sami: u stanju bez novih suseda. Veća granica ne bi našla ništa novo, pa se staje. Bez te oznake bi se granica povećavala do broja stanja.

Ali do tog trenutka su isprobani **svi** putevi bez ponavljanja, a njih u gustom grafu ima eksponencijalno mnogo. Pretraga u širinu u istoj situaciji obiđe svako stanje jednom. U zadatku [Word Ladder II](problem:0126#produbljivanje) merenje „puta nema“ zato nije ni pokušano za veće rečnike.

## Oznaka „na putu“, ne „posećeno“

U grafu se ne sme ići u krug, pa stanja na tekućem putu moraju biti obeležena. Ali oznaka se skida na povratku: drugi put sme da prođe kroz isto stanje. Globalna oznaka „posećeno“ bi ubrzala pretragu, ali bi izgubila puteve: stanje prvi put viđeno dugim putem ne bi bilo dostupno kraćem iz kasnijeg pokušaja.

## Kada se koristi

- **Ogroman ili beskonačan prostor stanja** sa ciljem na maloj dubini: slagalice, šah, planiranje poteza. Red pretrage u širinu ne bi stao u memoriju.
- **Kao osnova za IDA\***, gde granica nije broj koraka, nego procena ukupne cene.

## Kada ne

- Kad graf staje u memoriju, pretraga u širinu obiđe svako stanje jednom, a ovde se ista stanja obilaze mnogo puta, različitim putevima.
- Kad puta možda nema, jer se tada isprobaju svi putevi.

## Na šta paziti

- **Provera cilja pre provere granice.** Inače put koji stigne tačno na granici bude presečen.
- **Granica 0** znači da je početak i cilj; obično se kreće od nje ili od 1, zavisno od toga da li to može da se desi.
