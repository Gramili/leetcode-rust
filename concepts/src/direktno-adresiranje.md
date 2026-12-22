---
title: Direct addressing
serbian: Direktno adresiranje
summary: Vrednost je ujedno indeks u niz, pa pretraga ne traži ni heš ni poređenje.
related: hes-tabela, hashmap, niz, as-bytes, const, prebrojavanje, bitmaska, oznaka-u-znaku, ciklicna-zamena
---
## Ideja

Heš tabela od ključa prvo napravi broj, pa od broja mesto u nizu. Ako je ključ **već mali ceo broj**, oba koraka su suvišna. Dovoljan je običan niz u kom je ključ indeks, a vrednost ono što stoji na tom mestu.

```niz
koliko puta se javlja | 0:a [2]:b 1:c 0:d
```

Za ključ b se pročita jedno mesto. Nema računanja heša, nema kolizija, i nema najgoreg slučaja u kom pretraga postaje spora.

## Primer: brojanje slova

Malih engleskih slova ima 26, pa tabela ima 26 mesta. Slovo se u indeks pretvara oduzimanjem koda slova a:

```rust
fn count_letters(word: &str) -> [usize; 26] {
    let mut count = [0; 26];
    for byte in word.bytes() {
        count[usize::from(byte - b'a')] += 1;
    }
    count
}

let count = count_letters("banana");
assert_eq!(count[0], 3);  // a
assert_eq!(count[1], 1);  // b
assert_eq!(count[25], 0); // z
```

Ako su dozvoljeni svi ASCII znakovi, tabela od 128 mesta je i dalje mala, a oduzimanje nije potrebno.

## Primer: da li je već viđen

Vrednosti od 1 do n, i pitanje koja se ponavlja. Niz logičkih vrednosti je ovde isto što i skup:

```rust
/// Svi brojevi moraju da budu između 0 i numbers.len().
fn first_repeated(numbers: &[usize]) -> Option<usize> {
    let mut seen = vec![false; numbers.len() + 1];
    for &x in numbers {
        if seen[x] {
            return Some(x);
        }
        seen[x] = true;
    }
    None
}

assert_eq!(first_repeated(&[3, 1, 4, 1, 2]), Some(1));
assert_eq!(first_repeated(&[2, 1, 3]), None);
```

## Kako označiti prazno mesto

U heš tabeli ključ koji nije upisan ne postoji. U nizu **svako** mesto uvek ima neku vrednost, pa treba dogovor šta znači „nema“. Uobičajena su tri rešenja:

- nula, kad je nula prirodan odgovor, kao kod brojanja;
- `Option<T>`, najčitljivije, uz nešto više memorije za tipove kao što je `usize`;
- pomerena vrednost: upiše se indeks uvećan za jedan, pa nula ostaje slobodna za „nije viđeno“.

```rust
// Za svaki znak: indeks iza njegovog poslednjeg pojavljivanja.
let mut after_last = [0; 128];
for (i, byte) in "abca".bytes().enumerate() {
    after_last[usize::from(byte)] = i + 1;
}

assert_eq!(after_last[usize::from(b'a')], 4);
assert_eq!(after_last[usize::from(b'x')], 0); // nije viđen
```

Treći način koristi izabrano rešenje za [Longest Substring](problem:0003#poslednji_polozaj).

Dve takve tabele, za dva smera preslikavanja, ima [Isomorphic Strings](problem:0205#zamene).

Indeks može da se složi i iz više delova: [skraćenica reči](problem:0288#tabela) je prvo slovo, poslednje slovo i dužina, pa tabela ima 26 · 26 · 21 = 14.196 mesta.

Još tri primera: cifra kao indeks u [Integer to Roman](problem:0012#tabela) i u [tasterima telefona](problem:0017#red_po_red), i slovo kao indeks u [Roman to Integer](problem:0013#zdesna).

Tabela može da čuva i pomak za svako slovo, kao [Horspul u zadatku 28](problem:0028#horspul). Ako ključevi nisu brojevi, mogu prvo da se prevedu u redne brojeve: tako su zapisane reči u [zadatku 30](problem:0030#brojevi).

## Poređenje sa heš tabelom

| | Direktno adresiranje | Heš tabela |
|---|---|---|
| Pretraga | O(1) uvek | O(1) u proseku |
| Memorija | Po jedno mesto za svaki **mogući** ključ | Srazmerno broju **upisanih** ključeva |
| Ključevi | Mali celi brojevi | Bilo šta što može da se hešira |
| Redosled | Po ključu | Nema ga |

## Na šta paziti

- **Opseg, a ne broj ključeva.** Tri ključa između nula i milijardu bi tražila niz od milijardu mesta. Tu je heš tabela jedini razuman izbor.
- **Ključ van opsega** prekida program. Ulaz mora da bude zagarantovan ili proveren.
- **Negativni brojevi** ne mogu da budu indeks. Ako je opseg mali, dodaje se pomeraj: za vrednosti od −100 do 100 indeks je `(x + 100) as usize`.

Ključ može da bude i grupa slova, ako se [spakuje u bitove](pojam:pakovanje-u-bite). Deset slova DNK je broj od 20 bitova, pa u zadatku [Repeated DNA Sequences](problem:0187#tabela) svaki mogući prozor ima svoje mesto. Tabela može da čuva i gotove odgovore: [Reverse Bits](problem:0190#tabela) ima obrnut oblik svakog od 256 bajtova.

Kad za tabelu nema mesta, niz može da posluži kao sopstvena tabela: [oznakom u znaku broja](pojam:oznaka-u-znaku) ili [cikličnom zamenom](pojam:ciklicna-zamena).

Tabela se čita cela i kad je skoro prazna. U zadatku [Merge Intervals](problem:0056#tabela) je zato za nekoliko intervala mnogo sporija od sortiranja.
