---
title: Dynamic programming
serbian: Dinamičko programiranje
summary: Veliki zadatak se rešava iz odgovora na manje, a svaki manji se računa samo jednom.
related: memoizacija, rekurzija, matrica, gruba-sila, pohlepni-izbor, katalanovi-brojevi, problem-ranca, prefiksni-maksimumi, pretraga-u-sirinu, kadaneov-algoritam, jedan-red-tabele, kretanje-po-mrezi, fibonacijevi-brojevi, stepenovanje-matrice, rastojanje-izmene, majersov-postupak, dp-po-intervalima, dp-sa-stanjima, dp-nad-prefiksima, cifarski-dp, dp-na-stablu
---
## Ideja

Naziv zvuči složeno, a ideja nije: zapiši odgovore na male zadatke i od njih sastavi odgovor na veliki. Bitne su dve osobine zadatka:

1. **Odgovor se gradi od manjih odgovora.** Rešenje za n može da se izračuna iz rešenja za manje vrednosti.
2. **Isti manji zadaci se ponavljaju.** Inače nema šta da se uštedi pamćenjem.

Primer: na koliko načina se može popeti uz n stepenika, ako se prelazi jedan ili dva odjednom (LeetCode 70)? Na stepenik n se stiže sa n − 1 ili sa n − 2, pa se ta dva broja saberu.

```niz
broj načina | 1:0 1:1 2:2 (3):3 (5):4 {8}:5
```

## Kako se dolazi do rešenja

Korisno je odgovoriti na ova pitanja redom, pre pisanja koda:

1. **Šta tačno znači jedno polje?** Na primer: `ways[i]` je broj načina da se stigne na stepenik i. Ako se to ne može reći jednom rečenicom, ostalo neće uspeti.
2. **Od kojih polja zavisi?** Ovde od prethodna dva.
3. **Šta se zna odmah?** Za 0 i 1 postoji po jedan način.
4. **Kojim redom se popunjava?** Tako da potrebna polja već budu gotova.
5. **Gde je konačan odgovor?** Ovde na poslednjem mestu.

```rust
fn climb(n: usize) -> u64 {
    let mut ways = vec![1; n + 1]; // za 0 i 1: po jedan način
    for i in 2..=n {
        ways[i] = ways[i - 1] + ways[i - 2];
    }
    ways[n]
}

assert_eq!(climb(5), 8);
assert_eq!(climb(80), 37_889_062_373_143_906);
```

Obična rekurzija po istom pravilu za n = 80 se ne bi dočekala, jer iste stepenike računa milijarde puta.

## Dva smera

| Način | Kako radi | Kada odgovara |
|---|---|---|
| Odozgo nadole | Rekurzija koja pamti odgovore | Pravilo je jasno, redosled nije; potreban je samo deo polja |
| Odozdo nagore | Petlja popunjava tabelu | Redosled je jasan; nema rekurzije |

Prvi način ima i svoje ime, [memoizacija](pojam:memoizacija). Računaju se ista polja po istom pravilu. U zadatku [Regular Expression Matching](problem:0010#pamcenje) mogu da se uporede oba.

## Tabela sa dva broja

Kad podzadatak opisuju dva broja, polja čine [matricu](pojam:matrica). Najduži zajednički [podniz](pojam:podniz) dva teksta (LeetCode 1143) je tipičan primer. Polje (i, j) je odgovor za prvih i slova prvog i prvih j slova drugog teksta:

```rust
fn common(a: &[u8], b: &[u8]) -> usize {
    let mut best = vec![vec![0; b.len() + 1]; a.len() + 1];
    for i in 1..=a.len() {
        for j in 1..=b.len() {
            best[i][j] = if a[i - 1] == b[j - 1] {
                best[i - 1][j - 1] + 1 // isto slovo ulazi u podniz
            } else {
                best[i - 1][j].max(best[i][j - 1]) // izostavi jedno
            };
        }
    }
    best[a.len()][b.len()]
}

assert_eq!(common(b"abcde", b"ace"), 3);
assert_eq!(common(b"abc", b"xyz"), 0);
```

Red i kolona viška, za prazan tekst, uklanjaju posebne slučajeve na ivici.

## Ušteda memorije

Ako polje zavisi samo od prethodnog reda, ostali redovi nisu potrebni. Kod stepenika su dovoljna i dva broja:

```rust
fn climb(n: u32) -> u64 {
    let (mut previous, mut current) = (1, 1);
    for _ in 1..n {
        (previous, current) = (current, previous + current);
    }
    current
}

assert_eq!(climb(5), 8);
```

Kad se red prepisuje u mestu, treba paziti koja je vrednost stara, a koja već nova. Uporedi [celu tabelu](problem:0010#tabela) i [tabelu sa jednim redom](problem:0010#jedan_red).

## Redosled popunjavanja

Nije uvek „red po red“. Kod [najdužeg palindroma](problem:0005#tabela) polje zavisi od dela koji je kraći za dva, pa se ide po dužini. To je posebna, česta vrsta: [dinamičko programiranje po intervalima](pojam:dp-po-intervalima). Pogrešan redosled ne prijavljuje grešku: čita se polje koje još nije izračunato, i rezultat je tiho pogrešan.

## Na šta paziti

- Ne počinji od tabele. Prvo napiši rekurzivno pravilo, makar na papiru.
- Složenost je broj polja puta posao po polju. Za dva teksta od 1.000 slova to je milion polja.
- Tabela računa sve, i ono što neće trebati. Kad se lako odbacuju loše mogućnosti, jednostavnije rešenje ume da bude brže. To pokazuje merenje uz [zadatak 5](problem:0005#poredjenje).

Ne moraju da se čuvaju brojevi: u zadatku [Generate Parentheses](problem:0022#prvi_par) se od kraćih spiskova slažu duži.

U zadatku [Longest Valid Parentheses](problem:0032#kraj_na_mestu) tabela za svako mesto pamti dužinu ispravnog dela koji se baš tu završava.

U zadatku [Jump Game II](problem:0045#tabela) tabela pamti najmanji broj skokova do svakog mesta.

U zadatku [Maximal Square](problem:0221#zadatak) polje pamti stranu najvećeg kvadrata koji se tu završava, a slika dokazuje zašto o njoj odlučuje najmanji od tri suseda.

U zadatku [Unique Paths](problem:0062#jedan_red) polje tabele je broj puteva do njega. Kako se tabela svodi na jedan red piše na stranici [Jedan red tabele](pojam:jedan-red-tabele).
