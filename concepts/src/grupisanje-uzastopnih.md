---
title: Grouping consecutive runs
serbian: Grupisanje uzastopnih
summary: Niz se deli na grupe istih susednih elemenata, a svaka se obradi odjednom.
related: chunk-by, dva-pokazivaca, prebrojavanje, dedup, citanje-i-pisanje, kanonski-oblik, last-mut
---
## Čemu služi

U mnogim nizovima isti elementi stoje jedan do drugog. Tada je korisno gledati **grupe**, a ne pojedinačne elemente. Grupa je najduži deo u kom su svi susedi jednaki.

```niz
niz | [1] [1] [1] {2} {2} [1]
dužina | 3 _ _ 2 _ 1
```

Umesto šest elemenata su tu tri grupe: tri jedinice, dve dvojke, jedna jedinica. Iz toga se lako dobija najduža grupa, sažet zapis ili niz bez ponavljanja.

## Grupa nije isto što i broj pojavljivanja

Jedinica se iznad pojavljuje četiri puta, ali u **dve** grupe. [Prebrojavanje](pojam:prebrojavanje) bi ih spojilo i izgubilo raspored. Grupisanje čuva redosled i ne traži tabelu, jer gleda samo susede.

Ako je niz sortiran, razlike nema: svi jednaki su već jedan do drugog, i svaka vrednost ima tačno jednu grupu. Zato se često prvo sortira, pa grupiše.

## Sa dve granice

Grupa počinje na mestu `start`. Granica `end` ide udesno dok traje ista vrednost. Sledeća grupa počinje tačno tamo gde se ova završila.

```niz
start = 0 | [1]:start [1] [1] (2):end 2 1
start = 3 | ~1 ~1 ~1 [2]:start [2] (1):end
start = 5 | ~1 ~1 ~1 ~2 ~2 [1]:start
```

```rust
fn runs(items: &[i32]) -> Vec<(i32, usize)> {
    let mut out = Vec::new();
    let mut start = 0;
    while start < items.len() {
        let mut end = start + 1;
        // Prvo granica niza, pa tek onda čitanje.
        while end < items.len() && items[end] == items[start] {
            end += 1;
        }
        out.push((items[start], end - start));
        start = end;
    }
    out
}

assert_eq!(runs(&[1, 1, 1, 2, 2, 1]), [(1, 3), (2, 2), (1, 1)]);
assert_eq!(runs(&[]), []);
```

Petlja je u petlji, ali je vreme O(n): `end` nikad ne ide unazad, pa se svako mesto pročita najviše dvaput.

## Sa brojačem

Ako elementi stižu jedan po jedan, granice nisu poznate. Pamti se vrednost sadašnje grupe i njena dužina, a grupa se obradi kad stigne drugačija vrednost.

```rust
fn longest_run(items: impl IntoIterator<Item = char>) -> usize {
    let (mut last, mut len, mut best) = (None, 0, 0);
    for item in items {
        len = if last == Some(item) { len + 1 } else { 1 };
        last = Some(item);
        best = best.max(len);
    }
    best
}

assert_eq!(longest_run("aabbbac".chars()), 3);
assert_eq!(longest_run("".chars()), 0);
```

Ovde se najduža ažurira za svaki element, pa kraj nije poseban. Ako se grupa obrađuje tek kad se završi, **poslednju mora neko da zatvori posle petlje**. To je najčešća greška ove tehnike.

## Sa chunk_by

U Rustu grupe daje gotova metoda [chunk_by](pojam:chunk-by), i poslednja grupa je uključena:

```rust
let items = [1, 1, 1, 2, 2, 1];
let lengths: Vec<usize> = items
    .chunk_by(|a, b| a == b)
    .map(|run| run.len())
    .collect();
assert_eq!(lengths, [3, 2, 1]);
```

## Kad treba samo broj grupa

Ako se pita samo **koliko** grupa ima, granice ne trebaju. Svaka grupa ima tačno jedan početak, pa je dovoljno prebrojati početke: mesta koja nisu ista kao prethodno.

```rust
let items = [1, 1, 1, 2, 2, 1];
let changes = items.windows(2).filter(|pair| pair[0] != pair[1]).count();
assert_eq!(changes + 1, 3); // prvi element uvek počinje grupu
```

Svako mesto se proverava samo za sebe, pa nema ni stanja koje se prenosi, ni poslednje grupe koju treba zatvoriti. Tako se broje reči u zadatku [Number of Segments in a String](problem:0434#poceci), gde se broje samo grupe koje nisu razmaci.

## Uzastopne vrednosti umesto jednakih

Uslov za dva suseda ne mora da bude jednakost. Ako je „drugi je za jedan veći“, grupe su opsezi uzastopnih brojeva, kao u zadatku [Summary Ranges](problem:0228#prolaz):

```rust
let days = [3, 4, 5, 9, 12, 13];
let ranges: Vec<(i32, i32)> = days
    .chunk_by(|a, b| a + 1 == *b)
    .map(|run| (run[0], run[run.len() - 1]))
    .collect();
assert_eq!(ranges, [(3, 5), (9, 9), (12, 13)]);
```

Grupa tada ima i **ključ**: vrednost umanjena za mesto. U opsegu oba rastu za jedan, pa se razlika ne menja, a na rupi poraste. Brojevi 3, 4, 5 na mestima 0, 1, 2 svi imaju ključ 3, a 9 na mestu 3 ima ključ 6. Zato opsezi mogu da se dobiju i običnim grupisanjem, bez gledanja u suseda, što koriste [SQL upiti](problem:0180#ostrva) i scena [Ključ](problem:0228#kljuc). Važi samo za uređene brojeve bez ponavljanja.

## Kodiranje dužinom niza

Ako se umesto cele grupe zapiše samo koliko je duga i šta sadrži, dobija se kraći zapis. Engleski naziv je *run-length encoding*. Crno bela slika sa velikim jednobojnim površinama se tako smanji mnogo puta.

```rust
fn encode(text: &str) -> String {
    text.as_bytes()
        .chunk_by(|a, b| a == b)
        .map(|run| format!("{}{}", run.len(), char::from(run[0])))
        .collect()
}

assert_eq!(encode("wwwwwwwwbbb"), "8w3b");
// Bez ponavljanja zapis je duži od polaznog teksta.
assert_eq!(encode("abc"), "1a1b1c");
```

Zadatak [Count and Say](problem:0038#zadatak) primenjuje isti postupak na sopstveni rezultat, iznova i iznova. Tamo su grupe najviše po tri, pa se tekst ne skraćuje, nego raste za oko 30 % u svakom koraku.

Kad se grupa od jednog elementa piše bez broja, zapis nikad nije duži od polaznog. Zato može da se upiše preko samog ulaza, bez dodatnog niza: vidi [String Compression](problem:0443#citanje_i_pisanje), gde je i dokaz.

Isti postupak je i komanda `uniq -c`. Ona takođe vidi samo susedne redove, pa pre nje ide `sort`: vidi [cevovod za brojanje reči](problem:0192#cevovod).

## Zamke

- **Poslednja grupa.** Kad se obrada radi na promeni vrednosti, posle petlje ostaje još jedna neobrađena. U rešenju sa [lancem brojača](problem:0038#lanac) je zatvaranje kraja poseban deo koda.
- **Redosled uslova.** `items[end] == items[start] && end < items.len()` prvo čita, pa tek onda pita da li mesto postoji. Na kraju niza program puca.
- **Dužina kao jedna cifra.** `b'0' + len` važi samo do devet. Za duže grupe broj mora da se ispiše ceo.

## Kada ne pomaže

Ako jednaki elementi nisu susedni, a redosled nije važan, grupisanje samo po sebi ne znači mnogo. Tada ili prvo sortiraj, u O(n log n), ili prebroj u [heš mapi](pojam:hashmap), u O(n).
