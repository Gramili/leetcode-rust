---
title: Bidirectional BFS
serbian: Dvosmerna pretraga u širinu
summary: Pretraga kreće i od početka i od cilja, i staje kad se dva talasa dodirnu. Svaki ide samo do pola puta.
related: pretraga-u-sirinu, graf, hashset, mem-swap, kante-po-obrascu, dajkstrin-algoritam, susret-na-sredini
---
## Ideja

Obična [pretraga u širinu](pojam:pretraga-u-sirinu) se širi oko početka kao krug na vodi. Ako svaki čvor ima oko b suseda, a cilj je na d koraka, do kraja se obiđe oko bᵈ čvorova.

Kad je cilj poznat, može se krenuti i od njega. Dva talasa se sretnu na pola puta, pa svaki ima poluprečnik oko d/2:

| b | d | jedan talas, bᵈ | dva talasa, 2 · b^(d/2) |
|---|---|---|---|
| 10 | 6 | 1.000.000 | 2.000 |
| 25 | 4 | 390.625 | 1.250 |

To je cela dobit: koren iz posla, umesto celog posla.

## Kako radi

Postoje dva skupa: talas sa početka i talas sa cilja. U svakom krugu se jedan od njih proširi za jedan korak, ceo sloj odjednom. Za svaki nov čvor se prvo pita: da li je već u drugom talasu? Ako jeste, talasi su se dodirnuli i put je nađen.

```niz
na početku         | [hit] _ _ _ {cog}
širi se početak    | hit [hot] _ _ {cog}
širi se cilj       | hit hot _ [dog] [log] cog
širi se početak    | hit hot [dot] -> dog log cog
```

Kod `dot` se vidi kraj: jedan od njegovih suseda, `dog`, već je u talasu sa cilja.

```rust
use std::collections::HashSet;
use std::mem;

/// Najmanje koraka od `start` do `goal`; `next[i]` su susedi čvora i.
fn steps(next: &[Vec<usize>], start: usize, goal: usize) -> Option<usize> {
    if start == goal {
        return Some(0);
    }
    let mut seen = vec![false; next.len()];
    seen[start] = true;
    seen[goal] = true;
    let mut front = HashSet::from([start]);
    let mut back = HashSet::from([goal]);
    let mut steps = 0;
    while !front.is_empty() && !back.is_empty() {
        if front.len() > back.len() {
            mem::swap(&mut front, &mut back); // širi se manji
        }
        steps += 1;
        let mut layer = HashSet::new();
        for &u in &front {
            for &v in &next[u] {
                if back.contains(&v) {
                    return Some(steps); // talasi su se dodirnuli
                }
                if !seen[v] {
                    seen[v] = true;
                    layer.insert(v);
                }
            }
        }
        front = layer;
    }
    None
}

// Lanac 0 - 1 - 2 - 3 - 4, i ćorsokak 1 - 5.
let g = vec![vec![1], vec![0, 2, 5], vec![1, 3], vec![2, 4], vec![3], vec![1]];
assert_eq!(steps(&g, 0, 4), Some(4));
assert_eq!(steps(&g, 5, 0), Some(2));
let cut = vec![vec![1], vec![0], vec![]];
assert_eq!(steps(&cut, 0, 2), None);
```

## Zašto je tačno

Talasi rastu u celim slojevima. Posle k krugova talas sa početka sadrži tačno čvorove na udaljenosti k₁ od početka, a talas sa cilja tačno čvorove na k₂ od cilja, gde je k₁ + k₂ = k, a manje udaljeni su već viđeni.

Ako u krugu k + 1 neki sused pripada drugom talasu, put ima k + 1 korak. Kraćeg nema: na putu od najviše k koraka postojao bi čvor ili grana između dela bližeg početku od k₁ i dela bližeg cilju od k₂, pa bi se talasi dodirnuli u nekom ranijem krugu.

Za ovo je bitno da se širi **ceo sloj** odjednom, i da se dodir proverava prema **poslednjem sloju** drugog talasa. Čvor iz ranijih slojeva drugog talasa ne može biti sused novog sloja, jer bi tada bio otkriven ranije.

## Zašto se širi manji talas

Posao jednog kruga je srazmeran broju čvorova u talasu koji se širi. Ako je jedan kraj „gust“ (mnogo suseda), a drugi redak, širenje uvek istog talasa bi platilo baš gustu stranu. Pravilo „manji ide“ samo nađe jeftiniju stranu, a ne košta ništa: [mem::swap](pojam:mem-swap) zameni dva skupa u O(1).

## Kad puta nema

Kad jedan talas ostane bez novih čvorova, sve što se sa te strane može dostići je viđeno, a drugi talas nije dodirnut. Ako je cilj usamljen, njegov talas presahne posle prvog kruga, pa dvosmerna pretraga staje gotovo odmah, dok obična obilazi sve do čega se sa početka stiže. U zadatku [Word Ladder](problem:0127#dvosmerna) je zbog toga razlika u merenju „puta nema“ najveća.

## Svi najkraći putevi

Za [Word Ladder II](problem:0126#dvosmerna) se ne staje na prvom dodiru, nego se završi ceo krug, da bi se našle sve grane između talasa. Uz to se pamte grane, uvek u smeru od početka ka cilju, pa se na kraju putevi sastave obilaskom od početka.

## Kada ne pomaže

- **Cilj nije jedan čvor**, nego uslov („bilo koje polje na ivici“). Tada se talas sa cilja ne može ni započeti, osim ako se svi ciljevi ne stave u njega.
- **Usmeren graf** traži da talas sa cilja ide unazad, po obrnutim granama, koje treba imati.
- **Grane sa cenom.** Postoji i dvosmerni Dajkstrin algoritam, ali je uslov za kraj složeniji od prvog dodira.
- **Mali graf.** Dva skupa i stalno pitanje „da li je u drugom talasu“ koštaju više nego obična pretraga koja obiđe nekoliko čvorova.

## Na šta paziti

- **Ne stati usred kruga kad se traže svi putevi.** Prvi dodir je dovoljan za dužinu, ali ne i za spisak.
- **Smer grana.** Grana pronađena iz talasa sa cilja ima obrnut smer i mora se upisati okrenuta.
- **Brojanje.** Dužina puta je zbir krugova oba talasa, a ne broj krugova jednog.
