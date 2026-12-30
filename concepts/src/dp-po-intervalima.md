---
title: Interval DP
serbian: Dinamičko programiranje po intervalima
summary: Odgovor za ceo niz se sastavlja iz odgovora za njegove uzastopne delove, od najkraćih ka najdužim.
related: dinamicko-programiranje, memoizacija, matrica, podeli-pa-vladaj, rekurzija, bitmaska, palindrom, katalanovi-brojevi, minimaks
---
## Čemu služi

Kod mnogih zadataka sa nizom ili tekstom dovoljno je ići sleva nadesno: odgovor za prvih i članova zavisi od odgovora za prvih i − 1. To je najobičnije [dinamičko programiranje](pojam:dinamicko-programiranje).

Nekad to ne uspeva, jer poslednji korak ne skida član sa kraja, nego deli niz **negde u sredini**. Posle toga su oba dela opet isti zadatak, ali desni više ne počinje od početka niza. Zato nije dovoljno znati odgovor za svaki početak niza, nego za **svaki uzastopni deo**. Takav deo se zove interval, a određuju ga dva broja: gde počinje i koliko je dug.

Po tome se postupak i prepoznaje. Ako se u opisu zadatka deli, spaja, uklanja iz sredine ili skida sa oba kraja, odgovor se verovatno računa po intervalima.

## Popunjavanje po dužini

Delova dužine jedan ima n, i za njih se odgovor obično zna odmah. Deo dužine dva se sastavlja od dva dela dužine jedan, deo dužine tri od kraćih, i tako do celog niza.

```niz
dužina 1 | (a) b c {d}
dužina 2 | ab (bc) {cd}
dužina 3 | {abc} (bcd)
dužina 4 | [abcd]
```

Za deo `abcd` postoje tri podele, i svaka čita dva već popunjena polja:

- `a` i `bcd`
- `ab` i `cd`
- `abc` i `d`

Tabela ima oko n² / 2 polja, jer deo dužine len može da počne samo na prvih n − len + 1 mesta. Zato je popunjena samo polovina, i ona se sužava ka vrhu.

## Osnovni oblik

Primer: nekoliko gomila kamenja stoji u redu. U jednom koraku se spoje dve **susedne**, a to košta koliko i nova gomila ima kamenja. Koliko najmanje košta da ostane samo jedna?

Poslednji korak uvek spaja nešto levo i nešto desno od neke granice. Njegova cena je zbir celog dela, ma gde granica bila, pa se bira samo granica sa najjeftinijim delovima.

```rust
fn cheapest_merge(piles: &[u32]) -> u32 {
    let n = piles.len();
    // cost[len][i]: cena za deo koji počinje na i i ima len gomila.
    // Jedna gomila je već spojena, pa prvi red ostaje nula.
    let mut cost = vec![vec![0; n]; n + 1];
    for len in 2..=n {
        for i in 0..=n - len {
            let last_step: u32 = piles[i..i + len].iter().sum();
            let parts = (1..len)
                .map(|k| cost[k][i] + cost[len - k][i + k])
                .min()
                .expect("deo od bar dve gomile ima bar jednu podelu");
            cost[len][i] = parts + last_step;
        }
    }
    cost[n][0]
}

assert_eq!(cheapest_merge(&[3, 4, 5]), 19);
assert_eq!(cheapest_merge(&[4, 1, 1, 4]), 18);
assert_eq!(cheapest_merge(&[7]), 0);
```

Za `3, 4, 5` je jeftinije prvo spojiti 3 i 4, što košta 7, pa dodati 5 za još 12. Obrnutim redom bi bilo 9 + 12 = 21.

Tri petlje su uvek u istom redosledu: dužina, početak, mesto podele. U ovom kodu se zbir dela računa iznova. To ne kvari složenost, jer je isto toliko i podela, a kad se zbirovi početaka niza izračunaju unapred, svodi se na jedno oduzimanje.

## Zašto je tačno

Potrebne su dve stvari.

1. **Svaki način rešavanja ima poslednji (ili prvi) korak**, i taj korak deli interval na jednom od isprobanih mesta. Zato nijedna mogućnost nije preskočena.
2. **Delovi su posle toga nezavisni.** Šta se radi u levom ne utiče na to šta je moguće u desnom. Zato je dovoljno uzeti najbolji odgovor za svaki, bez pamćenja kako je nastao.

Kad druga tačka ne važi, postupak daje pogrešan rezultat. Tada se obično menja pitanje. Poznat primer je uklanjanje iz sredine niza, gde se posle uklanjanja delovi spoje. Ako se umesto prvog uklonjenog člana bira **poslednji**, delovi ponovo postaju nezavisni. Tako se rešava [Burst Balloons](problem:0312#poslednji), a [prva scena](problem:0312#zadatak) pokazuje zašto prvi izbor ne uspeva.

## Zamka: redosled petlji

Petlja po početku spolja deluje prirodno, ali ne radi: za deo koji kreće od 0 trebaju i delovi koji kreću od 1, a oni tada još nisu popunjeni. Greška je tiha. U tabeli stoji nula, i program računa sa njom.

```rust
fn wrong(piles: &[u32]) -> u32 {
    let n = piles.len();
    let mut cost = vec![vec![0; n]; n + 1];
    for i in 0..n {
        for len in 2..=n - i {
            let last_step: u32 = piles[i..i + len].iter().sum();
            let parts = (1..len).map(|k| cost[k][i] + cost[len - k][i + k]);
            cost[len][i] = parts.min().unwrap() + last_step;
        }
    }
    cost[n][0]
}

// Prava cena je 18, a ovde je deo „1, 1, 4“ ostao na nuli.
assert_eq!(wrong(&[4, 1, 1, 4]), 10);
```

Ispravna su dva redosleda: po dužini od kraće ka dužoj, ili po početku **od kraja ka početku**. Ako je teško odlučiti, pomaže [memoizacija](pojam:memoizacija): rekurzija sama pozove ono što joj treba, pa redosled ne mora da se smišlja.

## Kad se ne deli, nego skida sa krajeva

Nije uvek potrebna petlja po mestu podele. Deo teksta je [palindrom](pojam:palindrom) ako su mu krajnja slova ista, a sredina palindrom. Polje tada zavisi samo od jednog kraćeg, sa dužinom manjom za dva, pa se ukupno vreme smanjuje sa O(n³) na O(n²). Tako radi [tabela u zadatku Longest Palindromic Substring](problem:0005#tabela).

```rust
/// Koliko delova teksta su palindromi, računajući i pojedinačna slova.
fn palindromes(text: &[u8]) -> usize {
    let n = text.len();
    // Delovi dužine 0 i 1 su uvek palindromi.
    let mut good = vec![vec![true; n + 1]; n + 1];
    for len in 2..=n {
        for i in 0..=n - len {
            let ends = text[i] == text[i + len - 1];
            good[len][i] = ends && good[len - 2][i + 1];
        }
    }
    (1..=n).map(|len| (0..=n - len).filter(|&i| good[len][i]).count()).sum()
}

assert_eq!(palindromes(b"abc"), 3);
// Tri puta „a“, dvaput „aa“ i jednom „aaa“.
assert_eq!(palindromes(b"aaa"), 6);
```

## Par intervala, i skup umesto jednog odgovora

U zadatku [Scramble String](problem:0087#zadatak) se porede **dve** reči: može li deo prve, mešanjem, da postane deo druge. Pitanje ima dva početka i jednu zajedničku dužinu, pa bi tabela imala tri dimenzije, a sa petljom po podeli i četiri petlje.

Odgovor je samo „da“ ili „ne“. Zato svi počeci u drugoj reči mogu da stanu u bitove jednog broja, kao [bitmaska](pojam:bitmaska). Polje tada ne kaže „može“, nego „može na ovim mestima“, a jedna naredba obrađuje sva mesta odjednom. To je [izabrano rešenje](problem:0087#bitovi) tog zadatka.

```rust
// Deo „ab“ staje na mesta 0 i 3, a deo „c“ na mesta 2 i 4.
let left = 0b01001_u32;
let right = 0b10100_u32;
// Desni počinje dva mesta iza levog. Pomeranjem se oba bita poravnaju.
let both = left & (right >> 2);
// Ostalo je samo mesto 0: tamo stoji „abc“.
assert_eq!(both, 0b00001);
```

## Polje sa spiskom vrednosti

Polje ne mora da čuva jedan broj. U zadatku [Different Ways to Add Parentheses](problem:0241#tabela) se traže vrednosti izraza za **sve** rasporede zagrada, pa polje čuva spisak svih vrednosti tog dela. Svaki rez spaja svaku vrednost levog dela sa svakom vrednošću desnog.

Broj polja je i dalje O(n²), ali posao više nije O(n³): spiskovi rastu kao [Katalanovi brojevi](pojam:katalanovi-brojevi), pa toliko košta i poslednje polje. Kad se jednake vrednosti čuvaju jednom, [uz broj načina](problem:0241#brojanje), spiskovi umeju da budu mnogo kraći.

## Složenost

| oblik | polja | posao po polju | ukupno |
|---|---|---|---|
| skidanje sa krajeva | O(n²) | O(1) | O(n²) |
| podela na jednom mestu | O(n²) | O(n) | O(n³) |
| par intervala iste dužine, sa podelom | O(n³) | O(n) | O(n⁴) |

Stvarni broj koraka je osetno manji od n³. Kod podele na jednom mestu se probaju tačno (n³ − n) / 6 parova, pa za n = 100 to nije milion nego 166.650.

Memorija je O(n²), i teško se smanjuje. Trik sa [jednim redom tabele](pojam:jedan-red-tabele) ovde ne pomaže, jer podela čita delove **svih** kraćih dužina, a ne samo prethodne. Kod skidanja sa krajeva je drugačije: tu su dovoljna dva prethodna reda.

## Brže čitanje iste tabele

Petlja po mestu podele čita jedan deo duž reda tabele, a drugi **niz kolonu**. Kolona je u memoriji razbacana, pa je to za veliko n najsporiji deo posla. Kad leva granica ide unazad, petlje po podeli i po desnoj granici smeju da zamene mesta: za izabranu podelu se odjednom poprave sva polja istog reda.

```rust
/// Kao cheapest_merge, ali deo je [l, r), i sve se čita po redovima.
fn by_rows(piles: &[u32]) -> u32 {
    let n = piles.len();
    let mut sums = vec![0];
    for p in piles {
        sums.push(sums[sums.len() - 1] + p);
    }
    let mut cost = vec![vec![u32::MAX; n + 1]; n + 1];
    for l in (0..n).rev() {
        cost[l][l + 1] = 0;
        let (upper, done) = cost.split_at_mut(l + 1);
        let row = &mut upper[l];
        for k in l + 1..n {
            // svi kandidati za (l, k) su već probani: podele su bile manje od k
            let left = row[k];
            let right = &done[k - l - 1];
            for r in k + 1..=n {
                row[r] = row[r].min(left + right[r] + sums[r] - sums[l]);
            }
        }
    }
    cost[0][n]
}

assert_eq!(by_rows(&[3, 4, 5]), 19);
assert_eq!(by_rows(&[4, 1, 1, 4]), 18);
assert_eq!(by_rows(&[7]), 0);
```

Broj koraka je isti. Koliko se time dobija izmereno je [kod balona](problem:0312#poredjenje).

## Bez pregleda svih podela

Nekad podela usred dela ne donosi ništa novo. U zadatku [Encode String with Shortest Length](problem:0471#prvi_komad) rešenje dela uvek počinje nekim komadom: slovom ili ponavljanjem. Dovoljno je zato probati samo prvi komad, a korisnih ponavljanja sa istog početka obično ima malo. [Obična tabela](problem:0471#delioci) za isti deo proba svaki rez.

Ponekad se cena jedne strane sa pomeranjem podele samo povećava, a cena druge samo smanjuje. U zadatku [Guess Number Higher or Lower II](problem:0375#monotoni_red) se uzima veća od te dve, po pravilu [minimaks](pojam:minimaks). Postoji onda granica na kojoj se zamene. Sa jedne njene strane je najbolja sama granica, a sa druge najbolju podelu pamti [monotoni red](pojam:monotoni-red). Ukupno vreme padne sa O(n³) na O(n²). Obična [tabela](problem:0375#tabela) sa tri petlje je u istom zadatku, za poređenje.

## Odozdo ili odozgo

Tabela popuni sva polja. [Memoizacija](pojam:memoizacija) dođe samo do onih koja zatrebaju, i može da stane čim nađe odgovor. Šta je brže zavisi od toga koliki deo tabele je stvarno potreban:

- kad se traži najmanja ili najveća vrednost, gledaju se sve podele, pa su potrebna skoro sva polja i tabela je bolja;
- kad se traži „može ili ne može“, uz dobru proveru unapred većina polja nikad ne zatreba, i bolje prolazi memoizacija.

Merenje u zadatku [Scramble String](problem:0087#poredjenje) pokazuje baš drugi slučaj. Pamćenje je na običnim rečima nekoliko puta brže, a tabela ima vreme koje ne zavisi od ulaza.

## Kada ne pomaže

- **Niz je dugačak.** Za n = 10.000 tabela ima pedeset miliona polja, a koraka sa podelom je preko sto šezdeset milijardi.
- **Dovoljan je početak niza.** Ako se poslednji korak uvek dešava na kraju, jedna dimenzija je dovoljna, i sve ostalo je višak.
- **Delovi nisu uzastopni.** Za proizvoljne izbore članova intervali ne znače ništa; tu su potrebni [podskupovi](pojam:podskupovi).

## Zamke

- **Granice.** Deo sa početkom i i dužinom len završava se pre mesta i + len. Poslednji dozvoljen početak je n − len, pa opseg mora da bude `0..=n - len`.
- **Podela bez jednog dela.** Mesto podele ide od 1 do len − 1. Sa 0 ili len bi jedan deo bio prazan, a drugi isti onaj koji se upravo računa.
- **Dužina ili kraj.** Tabela može da se čuva i kao `[početak][kraj]`. Oba zapisa su dobra, ali mešanje ta dva u istom programu daje greške koje se teško nalaze.
