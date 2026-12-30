---
title: DP over prefixes
serbian: DP nad prefiksima
summary: Dinamičko programiranje nad tekstom ili nizom u kom je stanje dužina početka: „da li se (ili na koliko načina) prvih i znakova može rastaviti“.
related: dinamicko-programiranje, memoizacija, trie, hashset, tekst, vracanje-unazad, odsecanje, pretraga-u-sirinu, jedan-red-tabele
---
## Ideja

Mnogi zadaci traže da se tekst ili niz **iseče na komade** koji ispunjavaju neki uslov: svaki komad je reč iz rečnika, broj od 1 do 26, palindrom. Broj mogućih rezova raste kao 2ⁿ, jer između svaka dva susedna znaka rez može, a ne mora da stoji.

Ključno zapažanje: kad se zna gde je **poslednji** rez, ono što je ispred njega je opet isti problem, samo za kraći početak. Zato se za svaku dužinu i računa jedna vrednost:

- `ok[i]` kaže da li prvih i znakova može da se rastavi.
- `ok[0]` je `true`: prazan početak je rastavljen bez ijednog komada.
- `ok[i]` je `true` ako postoji j < i takvo da je `ok[j]` tačno, a `s[j..i]` dozvoljen komad.

Takvih stanja ima samo n + 1. Umesto 2ⁿ rasporeda rezova računa se n + 1 odgovor, a svaki se dobija iz već poznatih, kraćih. To je oblik [dinamičkog programiranja](pojam:dinamicko-programiranje) u kom je stanje jedan broj: dužina početka.

```niz
tekst       | c a t s a n d o g
ok[i]       | {da} ne ne [da] [da] ne ne {da} ne ne
```

Za `catsandog` sa rečima `cat, cats, and, sand, dog`: do mesta 3 se stiže sa `cat`, do 4 sa `cats`, do 7 sa `cat sand` i sa `cats and`. Ali od 7 do kraja ostaje `og`, a toga u rečniku nema, pa je poslednje polje `ne`.

## Kod

Rastavljanje na reči iz rečnika, kao u zadatku [Word Break](problem:0139#prefiksi):

```rust
use std::collections::HashSet;

fn can_split(s: &str, words: &[&str]) -> bool {
    let set: HashSet<&str> = words.iter().copied().collect();
    let longest = words.iter().map(|w| w.len()).max().unwrap_or(0);
    let mut ok = vec![false; s.len() + 1];
    ok[0] = true;
    for end in 1..=s.len() {
        // Poslednja reč nije duža od najduže u rečniku.
        let first = end.saturating_sub(longest);
        ok[end] = (first..end).any(|j| ok[j] && set.contains(&s[j..end]));
    }
    ok[s.len()]
}

assert!(can_split("leetcode", &["leet", "code"]));
assert!(can_split("applepenapple", &["apple", "pen"]));
assert!(!can_split("catsandog", &["cats", "dog", "sand", "and", "cat"]));
```

## Zašto je tačno

Svaki ispravan raspored prvih i znakova ima poslednji komad, recimo `s[j..i]`. Sve ispred njega je ispravan raspored prvih j znakova, pa je `ok[j]` tačno. Petlja proba svako j, pa takav raspored ne može da promakne. Obrnuto, ako su `ok[j]` i komad `s[j..i]` ispravni, njihov spoj je raspored prvih i znakova. Dakle `ok[i]` je tačno onda i samo onda kad raspored postoji.

Redosled je bitan samo u jednom: `ok[j]` mora da bude izračunat pre `ok[i]` za svako j < i. Petlja po rastućem i to obezbeđuje sama.

## Isto stanje, druga pitanja

Stanje ostaje isto, a menja se samo šta se o prefiksu pamti:

- **Da li može:** `bool`, i `ili` preko svih j. Zadatak [Word Break](problem:0139#prefiksi).
- **Koliko najviše vredi:** broj, i `max` preko mogućih poslednjih odluka. U zadatku [House Robber](problem:0198#dva_zbira) se poslednja kuća ili preskoči ili uzme, pa se gledaju samo dva prethodna prefiksa, i umesto niza su dovoljne dve promenljive.
- **Na koliko načina:** broj, i zbir preko svih j. Zadatak [Decode Ways](problem:0091#dve), gde su komadi brojevi od 1 do 26, pa j može da bude samo i − 1 ili i − 2.
- **Najmanje komada:** broj, i najmanji preko svih j, plus jedan.
- **Svi rasporedi:** za svako i se pamte sva j iz kojih se stiže. To je graf unazad, i rasporedi se čitaju hodom od n do 0, kao u [Word Break II](problem:0140#veze).

Kad komad može da bude dugačak najviše L znakova, j ide samo od i − L do i − 1. U Word Break je L dužina najduže reči, a u Decode Ways 2, pa je tamo dovoljno [pamtiti samo dve poslednje vrednosti](pojam:jedan-red-tabele).

## Napred ili nazad

Ista tabela može da se puni i „guranjem“: iz svakog dostižnog mesta j se upišu sva mesta i do kojih vodi neki komad koji počinje u j. Tako radi [trie u zadatku Word Break](problem:0139#trie). Prednost je što se svi komadi iz istog početka nađu jednim hodom kroz [trie](pojam:trie), slovo po slovo, umesto da se svaki hešira posebno.

Simetrično, može se računati **ostatak** umesto početka: `finish[i]` kaže da li se tekst od mesta i do kraja rastavlja. To je isto što i [memoizacija](pojam:memoizacija) rekurzije koja seče prvu reč. U [Word Break II](problem:0140#odsecanje) se baš ta tabela koristi za [odsecanje](pojam:odsecanje): pretraga ne ulazi u mesto iz kog se ne stiže do kraja.

Kad isti rečnik služi za mnogo tekstova, trie se pravi samo jednom. U zadatku [Concatenated Words](problem:0472#trie) su tekstovi same reči iz rečnika, pa cela reč ne sme da se uzme kao svoj deo. Zato se reči obrađuju po dužini, i u stablo se upisuju tek posle provere.

## Složenost

Za n znakova i komade do L znakova: n · L kandidata. Koliko košta jedan kandidat zavisi od provere:

| provera komada | cena | ukupno |
|---|---|---|
| heš skup, komad se hešira ceo | L | O(n · L²) |
| hod kroz trie iz istog početka | 1 | O(n · L) |
| uslov nad jednim ili dva znaka | 1 | O(n) |

Memorija je O(n) za tabelu, plus ono što drži rečnik.

## Kada ne pomaže

- Kad komad zavisi od **više** od svog položaja, na primer od toga koji je komad bio pre njega, stanje „dužina početka“ nije dovoljno. Treba [DP sa stanjima](pojam:dp-sa-stanjima), gde se uz dužinu pamti i poslednji izbor.
- Kad se traže **svi** rasporedi, tabela ne smanjuje posao ispod veličine odgovora: rasporeda može da bude 2ⁿ⁻¹, i svaki se mora ispisati. Tabela tada služi da pretraga ne gubi vreme na slepe ulice.

## Zamke

- `ok[0]` je `true`. Sa `false` nijedan prefiks nikad ne postane tačan.
- Indeksi su dužine, ne mesta znakova: `ok` ima n + 1 polja, a komad koji se završava u i je `s[j..i]`, bez znaka i.
- Pohlepno uzimanje najduže (ili najkraće) reči ne radi: `cars` sa `car, ca, rs` se rastavlja samo kao `ca rs`.
- „Ne može“ je odgovor kao i svaki drugi. Kod rekurzije sa pamćenjem mora da se zapiše, inače se zamka `aaa…ab` opet rešava eksponencijalno.
