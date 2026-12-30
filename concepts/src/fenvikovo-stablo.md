---
title: Fenwick tree
serbian: Fenvikovo stablo
summary: Zbir prvih k elemenata niza koji se stalno menja. I izmena i pitanje su O(log n), u jednom nizu iste dužine kao podaci.
related: segmentno-stablo, prefiksni-zbirovi, podela-na-blokove, niz-razlika, brisanje-najnizeg-bita, wrapping-neg, sazimanje-koordinata, binarni-zapis, rangiranje, matrica, inverzije
---
## Kako se problem prepoznaje

Treba zbir dela niza, ili broj zapisa do neke vrednosti, a podaci se **menjaju između pitanja**. Dva znaka zajedno:

- pitanje je zbir ili brojanje, dakle nešto što može i da se oduzme;
- izmene i pitanja stižu izmešano, pa ne može prvo sve da se upiše, a zatim jednom izračuna.

Ako drugog znaka nema, dovoljni su [prefiksni zbirovi](pojam:prefiksni-zbirovi). Ako nema prvog, treba [segmentno stablo](pojam:segmentno-stablo).

Kako je struktura napravljena, zašto dužina zbira stoji u rednom broju polja i zašto nijedna izmena ne preskoči polje, pokazuje posebna stranica [Fenwick tree](celina:data_structures/fenwick_tree). Ovde je za šta se koristi.

## Dve radnje koje ume

Sve ostalo se svodi na njih: dodaj broj jednom mestu, i saberi prvih k mesta.

```rust
struct Fenwick(Vec<i64>);

impl Fenwick {
    fn new(n: usize) -> Self {
        Fenwick(vec![0; n + 1]) // polje 0 se ne koristi
    }
    fn add(&mut self, at: usize, delta: i64) {
        let mut i = at + 1;
        while i < self.0.len() {
            self.0[i] += delta;
            i += i & i.wrapping_neg();
        }
    }
    /// Zbir prvih `count` mesta.
    fn prefix(&self, mut count: usize) -> i64 {
        let mut total = 0;
        while count > 0 {
            total += self.0[count];
            count &= count - 1;
        }
        total
    }
}

let mut sales = Fenwick::new(7); // prodaja po danima
for (day, amount) in [120, 80, 95, 60, 140, 200, 30].into_iter().enumerate() {
    sales.add(day, amount);
}
assert_eq!(sales.prefix(5) - sales.prefix(2), 295); // dani 2, 3 i 4
sales.add(3, -60); // naknadno storniran dan 3
assert_eq!(sales.prefix(5) - sales.prefix(2), 235);
```

Kad je data nova vrednost, a ne razlika, prvo se od nje oduzme stara. To je cela razlika između ove dve radnje i zadatka [Range Sum Query - Mutable](problem:0307#fenwick).

## Mesto kao vrednost: koliko ih je manjih

Najčešća upotreba nije zbir podataka, nego **brojanje po vrednosti**. Mesto u strukturi je tada vrednost, a u njemu piše koliko puta je viđena. Zbir prvih v mesta je broj viđenih koji su manji od v.

Primer: rezultati stižu jedan po jedan, a za svaki treba odmah reći koliko je ranijih bilo slabijih.

```rust
fn weaker_before(scores: &[usize], limit: usize) -> Vec<i64> {
    let mut seen = vec![0i64; limit + 1];
    scores
        .iter()
        .map(|&score| {
            // Koliko je viđenih na mestima 0..score.
            let (mut i, mut weaker) = (score, 0);
            while i > 0 {
                weaker += seen[i];
                i &= i - 1;
            }
            // Zabeleži i ovaj.
            let mut i = score + 1;
            while i < seen.len() {
                seen[i] += 1;
                i += i & i.wrapping_neg();
            }
            weaker
        })
        .collect()
}

assert_eq!(weaker_before(&[50, 70, 60, 70, 10], 100), [0, 1, 1, 2, 0]);
```

Isto brojanje daje i broj parova u pogrešnom redosledu, odnosno [inverzija](pojam:inverzije): za svaki element koliko je ranijih većih. Zadatak [Count of Smaller Numbers After Self](problem:0315#fenwick) pita to za svako mesto posebno. Kad su vrednosti velike ili nisu celi brojevi, prvo se zamene rednim brojem u uređenom spisku; vidi [Coordinate compression](pojam:sazimanje-koordinata).

## Obrnuto pitanje: koje je k-to slobodno mesto

Nekad je poznat zbir, a traži se mesto: gde se nalazi prazno sedište ispred kog je tačno k praznih? Pretraga po sredini sa `prefix` bi tražila log² n koraka. Kad je dužina stepen dvojke, dovoljan je jedan silazak: skoči za pola, pa za četvrtinu, i tako dalje, i preskoči svaki blok koji ne sadrži dovoljno.

```rust
// osam mesta; free[i] pokriva onoliko mesta koliko je najniži bit od i
let mut free: Vec<i32> = (0..8).map(|i: i32| i & -i).collect();
let mut take = |mut before: i32| {
    let (mut place, mut step) = (0, 4);
    while step > 0 {
        let count = &mut free[place + step];
        if *count <= before {
            before -= *count; // ceo blok je ispred traženog mesta
            place += step;
        } else {
            *count -= 1; // mesto je unutra, i od sada je zauzeto
        }
        step /= 2;
    }
    place
};
assert_eq!(take(4), 4);
assert_eq!(take(4), 5); // mesto 4 više nije slobodno
assert_eq!(take(0), 0);
```

Isti prolaz mesto i nađe i zauzme. Tako radi [Queue Reconstruction by Height](problem:0406#fenwick), i tamo se vidi zašto su pogledani baš oni blokovi koji mesto pokrivaju.

## Dodavanje celom delu

Kad se menja ceo deo, a čita po jedan element, struktura se napravi nad **razlikama suseda**. Početak dela dobije +v, mesto odmah iza kraja −v, a vrednost elementa je zbir svih razlika do njega. To je [niz razlika](pojam:niz-razlika) koji ume da odgovori i usred izmena.

```rust
let mut diff = vec![0i64; 9]; // osam mesta
let mut add = |at: usize, delta: i64| {
    let mut i = at + 1;
    while i < diff.len() {
        diff[i] += delta;
        i += i & i.wrapping_neg();
    }
};
// Dodaj 5 mestima 2..6, pa 1 mestima 4..8.
for (from, to, v) in [(2, 6, 5), (4, 8, 1)] {
    add(from, v);
    add(to, -v);
}
let value = |at: usize| {
    let (mut i, mut total) = (at + 1, 0);
    while i > 0 {
        total += diff[i];
        i &= i - 1;
    }
    total
};
assert_eq!([1, 2, 4, 5, 6, 7].map(value), [0, 5, 6, 6, 1, 1]);
```

## U dve dimenzije

Za tabelu se u svako polje po redovima stavi još jedna ista struktura, po kolonama. Dve petlje jedna u drugoj, i ništa više. Tako radi izabrano rešenje zadatka [Range Sum Query 2D - Mutable](problem:0308#fenwick). Sa svakom dimenzijom se množi po jedan logaritam, pa se već u tri retko isplati.

## Koliko to vredi

U merenju uz [zadatak 307](problem:0307#poredjenje), kad se izmene i pitanja smenjuju, ova struktura je od hiljadu brojeva naviše najbrža od pet rešenja. Ispod toga je običan niz bar toliko dobar. Kad pitanja ili izmene ubedljivo preovladaju, prednost imaju prostija rešenja koja tu češću radnju završe u jednom ili dva koraka.

## Kada ne pomaže

- **Najmanji ili najveći u delu niza.** Deo nastaje oduzimanjem dva početka, a najveći se ne može oduzeti. Samo ako se pita uvek od početka i vrednosti samo rastu, i to radi.
- **Elementi se ubacuju u sredinu.** Sva mesta iza se pomere, a sa njima i sva polja. Treba uređeno stablo sa zbirovima u čvorovima.
- **Podaci se ne menjaju.** Prefiksni zbir je jedno oduzimanje, i ništa ga ne pretiče.
- **Klizni prozor.** Ako se deo uvek pomera za jedno mesto udesno, dovoljno je dodati ko ulazi i oduzeti ko izlazi; vidi [klizni prozor](pojam:klizni-prozor).

## Na šta paziti

- **Mesta od nule, polja od jedan.** Prelaz se radi samo na ulazu u funkciju. Izmena koja krene od polja 0 nikad se ne završi, jer nula nema najnižu jedinicu.
- **Prazan početak je ispravan.** Zbir prvih 0 mesta je 0, pa deo od početka niza nije poseban slučaj.
- **Decimalni brojevi.** Posle mnogo dodavanja i oduzimanja greška se skuplja i ne nestaje. Za novac uzmi cele pare.
- **Prekoračenje.** U polju može da bude zbir celog niza, i kad je svaki element mali.
