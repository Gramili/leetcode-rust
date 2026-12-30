---
title: Inverted index
serbian: Invertovani indeks
summary: Za svaku vrednost unapred zapisan spisak mesta na kojima stoji, pa upit ne čita ceo ulaz.
related: hashmap, podniz, hes-tabela, or-default, eksponencijalna-pretraga, dva-pokazivaca, kante-po-vrednosti, spajanje-sortiranih-nizova, trie, baze-podataka
---
## Ideja

Niz odgovara na pitanje „šta stoji na mestu 3?“. Često je potrebno obrnuto: „**gde** stoji reč luk?“. Bez pripreme se za to čita ceo niz, svaki put.

Invertovani indeks je unapred zapisan odgovor za svaku vrednost: spisak mesta na kojima se nalazi.

```niz
reči | luk:0 so:1 luk:2 med:3 luk:4
luk | 0 2 4
so | 1
med | 3
```

Isto to stoji na kraju stručne knjige: pojam, pa brojevi strana. Knjiga ide od strane ka rečima, a registar od reči ka stranama. Otud i naziv.

## Kod

Jedno čitanje, i [HashMap](pojam:hashmap) čije su vrednosti spiskovi:

```rust
use std::collections::HashMap;

let words = ["luk", "so", "luk", "med", "luk"];
let mut places: HashMap<&str, Vec<usize>> = HashMap::new();
for (i, word) in words.iter().enumerate() {
    places.entry(word).or_default().push(i);
}

assert_eq!(places["luk"], [0, 2, 4]);
assert_eq!(places["so"], [1]);
assert_eq!(places.get("sir"), None);
```

[or_default](pojam:or-default) napravi prazan spisak kad se vrednost pojavi prvi put.

## Spiskovi su odmah uređeni

Niz se čita sleva nadesno, pa se u svaki spisak dopisuju sve veća mesta. **Sortiranje nije potrebno**, a uređenost je ono što indeks čini korisnim:

- prvo i poslednje mesto su na krajevima spiska;
- broj pojava između dva mesta daju dve [binarne pretrage](pojam:binarna-pretraga);
- dva spiska se porede uporednim hodom, bez heširanja.

```rust
/// Koliko puta vrednost stoji na mestima od `from` do `to`, bez `to`.
fn count_between(places: &[usize], from: usize, to: usize) -> usize {
    places.partition_point(|&p| p < to) - places.partition_point(|&p| p < from)
}

assert_eq!(count_between(&[0, 2, 4], 1, 5), 2);
assert_eq!(count_between(&[0, 2, 4], 5, 9), 0);
```

## Upit sa dve vrednosti

Najčešći upit gleda dva spiska: gde su obe vrednosti (presek), ili koliko su blizu. Izbor postupka zavisi od njihovih dužina m i n:

| postupak | vreme | kad je dobar |
|---|---|---|
| [dva pokazivača](pojam:dva-pokazivaca) | O(m + n) | dužine su slične |
| [binarna pretraga](pojam:binarna-pretraga) dužeg | O(m log n) | jedan je mnogo kraći |
| [eksponencijalna pretraga](pojam:eksponencijalna-pretraga) | O(m log(1 + n/m)) | odnos dužina se ne zna |

Sva tri su prikazana i izmerena u zadatku [Shortest Word Distance II](problem:0244#dva_pokazivaca).

## Koliko košta

**Pravljenje je O(n)** u proseku, uz jedno heširanje po članu. **Memorija je O(n)**: svako mesto je zapisano tačno jednom, a svaka različita vrednost još jednom kao ključ.

Heširanje i dopisivanje su mnogo skuplji od običnog čitanja. Za jedno pitanje je zato brži jedan prolaz, kao u zadatku [Shortest Word Distance](problem:0243#jedan_prolaz). Indeks se isplati kad se nad istim podacima pita više puta.

## U pretraživačima i bazama

Pretraživač teksta za svaku reč čuva uređen spisak dokumenata, a često i mesta u svakom od njih. Upit od dve reči je presek dva spiska. Upit pod navodnicima traži i da mesta budu susedna.

Spiskovi se čuvaju sabijeno: umesto brojeva stoje razlike između susednih, koje su male. Reči koje su skoro u svakom dokumentu imaju ogromne spiskove, pa se od njih nikad ne kreće. Prvo se uzme najređa.

Indeks nad kolonom u [bazi podataka](pojam:baze-podataka) služi istoj svrsi: od vrednosti vodi ka redovima u kojima je. Zato pre pisanja sopstvenog treba proveriti da li ga baza već ima.

## Na šta paziti

- **Podaci koji se menjaju.** Brisanje ili umetanje u sredinu niza pomera sva mesta iza, pa indeks prestaje da važi. Tada se umesto mesta čuva stalna oznaka zapisa.
- **Vrednost koje nema.** `places["sir"]` prekida program, a `get` vraća `None`. Prvi oblik je u redu samo kad se zna da vrednost postoji.
- **Mali broj mogućih vrednosti.** Kad su vrednosti mala slova ili brojevi do nekoliko hiljada, umesto mape je dovoljan niz spiskova.
- **Isti spisak dvaput.** Kad se traži rastojanje između dve pojave **iste** vrednosti, poređenje spiska sa samim sobom daje 0. Tada se gledaju susedna mesta; vidi [Shortest Word Distance III](problem:0245#poslednji_pogodak).
