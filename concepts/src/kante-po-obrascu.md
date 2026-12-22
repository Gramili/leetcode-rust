---
title: Pattern buckets
serbian: Kante po obrascu
summary: Svaki zapis ide u nekoliko kanti, po jednu za svaki obrazac sa džokerom. Zapisi iz iste kante su slični, bez poređenja svakog sa svakim.
related: kanonski-oblik, hashmap, entry, graf, pretraga-u-sirinu, dvosmerna-pretraga-u-sirinu, grupisanje-uzastopnih, kante-po-vrednosti
---
## Ideja

Kad su dva zapisa „slična“ ako se razlikuju na tačno jednom mestu, svaki par ne mora da se poredi. Dovoljno je za svako mesto napraviti **obrazac** u kom je to mesto zamenjeno džokerom:

```niz
hot | *ot h*t ho*
hit | *it {h*t} hi*
dot | {*ot} d*t do*
```

Reči `hot` i `hit` dele obrazac `h*t`, pa su susedi; `hot` i `dot` dele `*ot`. Obrazac je [kanonski oblik](pojam:kanonski-oblik) za grupu reči koje se razlikuju samo na tom mestu, a [HashMap](pojam:hashmap) od obrasca do spiska je skup kanti.

```rust
use std::collections::HashMap;

fn buckets<'a>(words: &[&'a str]) -> HashMap<String, Vec<&'a str>> {
    let mut out: HashMap<String, Vec<&str>> = HashMap::new();
    for &w in words {
        for i in 0..w.len() {
            // Reči su ASCII, pa je bajt isto što i slovo.
            let key = format!("{}*{}", &w[..i], &w[i + 1..]);
            out.entry(key).or_default().push(w);
        }
    }
    out
}

let b = buckets(&["hot", "hit", "dot", "dog"]);
assert_eq!(b["h*t"], ["hot", "hit"]);
assert_eq!(b["*ot"], ["hot", "dot"]);
assert_eq!(b["do*"], ["dot", "dog"]);
assert_eq!(b["hi*"], ["hit"]); // kanta sa jednom rečju ne daje granu
```

Nije isto što i [kante po vrednosti](pojam:kante-po-vrednosti): tamo broj ide u tačno jednu kantu, po svojoj veličini, i kante su uređene. Ovde zapis ide u više kanti, a kanta je ključ, bez ikakvog redosleda.

## Zašto je tačno

Ako se dve reči razlikuju samo na mestu i, obrazac na mestu i im je isti, pa su u istoj kanti. Obrnuto, dve reči iz iste kante se poklapaju svuda osim možda na džokeru. Ako su različite, razlikuju se baš tamo, u jednom slovu.

## Koliko košta

Za n reči od m slova pravi se m · n obrazaca, svaki od m znakova: O(m² · n) vremena i memorije. Poređenje svakog para je O(m · n²). Kante se isplate kad je n mnogo veće od m, što je obično slučaj: 5.000 reči od 10 slova je 50.000 obrazaca prema 12,5 miliona parova.

Kad se kante čitaju u [pretrazi u širinu](pojam:pretraga-u-sirinu), pročitanu kantu treba isprazniti. Inače bi gusta kanta od stotinu reči bila pročitana stotinu puta, i posao bi opet postao kvadratan. U zadatku [Word Ladder](problem:0127#kante) se to vidi na delu.

## Kada ne pomaže

- **Jedno pitanje nad malim delom podataka.** Kante se prave za sve, iako pretraga možda dotakne nekoliko reči. Tada je jeftinije nabrojati moguće susede i proveriti ih u skupu.
- **Sličnost nije „jedno mesto“.** Za umetanje i brisanje slova (rastojanje izmene) obrazac mora da ima i džoker za „ništa“, pa kanti ima više. Za veće razlike broj obrazaca brzo raste.

## Gde se sreće

- Traženje gotovo istih zapisa: šifre, registarske tablice, kodovi proizvoda sa jednom greškom u kucanju.
- Grupisanje po delu ključa: svi telefoni koji se razlikuju samo u poslednjoj cifri.
- Uopšte, kad je poređenje „svaki sa svakim“ preskupo, a sličnost se može opisati kao „isti, osim na jednom mestu“.

## Na šta paziti

- **Zapisi moraju biti različiti.** Dva ista zapisa dele svih m kanti, pa bi izgledali kao susedi.
- **Ključ je nov niz.** Svaki obrazac zauzima memoriju. Kad su zapisi kratki, može se umesto niza čuvati broj ili par (mesto, ostatak).
- **Džoker ne sme da bude znak iz podataka.** Za mala slova je `*` bezbedan.
