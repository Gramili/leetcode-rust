---
title: Newton's method
serbian: Njutnova metoda
summary: Pretpostavka se popravlja pomoću nagiba funkcije, pa se broj tačnih cifara u svakom koraku približno udvostruči.
related: binarna-pretraga, matematika, f64, interpolaciona-pretraga, leading-zeros-i-ilog2, cifra-po-cifra, kvadratna-jednacina
---
## Čemu služi

Traži se broj za koji je neka funkcija jednaka nuli. Koren broja 99 je takav broj: to je r za koje je r² − 99 = 0. Mnoga pitanja se tako prevode, od korena i recipročne vrednosti do kamatne stope.

[Binarna pretraga](pojam:binarna-pretraga) to isto rešava polovljenjem i u svakom koraku sazna jedan bit odgovora. Njutnova metoda koristi i **koliko** je pretpostavka pogrešila, pa napreduje mnogo brže.

## Ideja

Na mestu trenutne pretpostavke se funkcija zameni pravom linijom istog nagiba, tangentom. Gde linija seče nulu lako se izračuna, i to je sledeća pretpostavka:

`nova = stara − f(stara) / f'(stara)`

Funkcija i njena tangenta su u blizini skoro iste. Što je pretpostavka bliža, to je i zamena bolja.

## Kvadratni koren

Za f(r) = r² − x je nagib 2r. Kad se to uvrsti i sredi, ostane samo prosek:

`nova = (stara + x / stara) / 2`

To ima i jednostavno značenje bez ikakvih tangenti. Pravougaonik površine x ima stranice `stara` i `x / stara`. Ako je jedna duža od korena, druga je kraća, pa je njihov prosek bliži korenu od obe.

```rust
fn sqrt(x: f64, steps: u32) -> f64 {
    let mut root = x; // loš, ali dozvoljen početak za x >= 1
    for _ in 0..steps {
        root = (root + x / root) / 2.0;
    }
    root
}

assert_eq!(sqrt(2.0, 1), 1.5);
assert!((sqrt(2.0, 3) - 2.0_f64.sqrt()).abs() < 1e-5);
assert!((sqrt(2.0, 5) - 2.0_f64.sqrt()).abs() < 1e-15);
```

## Zašto je tako brza

Neka je pretpostavka za deo *e* veća od korena. Posle jednog koraka je greška približno e² / 2. Kvadrat malog broja je mnogo manji broj: od 0,01 postane 0,00005. Broj tačnih cifara se zato otprilike udvostruči.

| Korak | Pretpostavka za √2 | Tačnih cifara |
|---|---|---|
| 1 | **1**,5 | 1 |
| 2 | **1,41**6666… | 3 |
| 3 | **1,41421**5686… | 6 |
| 4 | **1,41421356237**4… | 12 |

Ovo se zove kvadratna konvergencija. Za b tačnih bitova je potrebno oko log b koraka, pa je kod brojeva do n to O(log log n).

## Početna pretpostavka

Ubrzanje nastupa tek **u blizini** rešenja. Dok je pretpostavka mnogo veća od korena, x / stara je zanemarljivo, i korak je samo prepolovi. Od x = 2³⁰ do korena 2¹⁵ bi tako trebalo petnaestak koraka pre nego što ubrzanje uopšte počne.

Zato vredi potrošiti malo truda na početak. Koren ima upola manje binarnih cifara od broja, a broj cifara daje [ilog2](pojam:leading-zeros-i-ilog2) jednom instrukcijom:

```rust
/// Najmanji stepen dvojke koji je sigurno veći od korena.
fn start(x: u32) -> u32 {
    1 << (x.ilog2() + 1).div_ceil(2)
}

assert_eq!(start(99), 16); // koren je 9,9
assert_eq!(start(1_000_000), 1024); // koren je 1000
```

Takav početak je najviše duplo veći od korena, pa tri ili četiri koraka rešavaju svaki 32-bitni broj.

## Celi brojevi

Sa celim brojevima se i količnik i prosek zaokružuju naniže. Uobičajena petlja staje čim pretpostavka prestane da opada:

```rust
fn integer_sqrt(x: u64) -> u64 {
    if x == 0 {
        return 0;
    }
    let mut root = 1 << (x.ilog2() + 1).div_ceil(2);
    loop {
        let next = (root + x / root) / 2;
        if next >= root {
            return root;
        }
        root = next;
    }
}

assert_eq!(integer_sqrt(99), 9);
assert_eq!(integer_sqrt(100), 10);
assert_eq!(integer_sqrt(10_u64.pow(18) - 1), 999_999_999);
```

Početak **mora** da bude iznad korena. Odozgo niz opada sve do traženog broja, a odozdo prvi korak naraste i petlja bi odmah stala.

Uslov ne sme da bude „dok se ne ustali“. Za x = 99 pretpostavka ide na 9, pa na 10, pa opet na 9, i nikad se ne ustali:

```niz
pretpostavke za 99 | 16 11 10 {9} (10) {9} (10) {9}
```

To se dešava kad god je x za jedan manji od potpunog kvadrata.

## Stalan broj koraka

Kad je početak dobar, unapred se zna koliko je koraka dovoljno. Tada uslov nije potreban, a na kraju se jednom proveri da li je rezultat za jedan prevelik. Tako radi izabrano rešenje zadatka [Sqrt(x)](problem:0069#njutn). Procesor nema šta da pogađa, pa je to i brže; isti razlog stoji iza [pretrage bez grananja](pojam:pretraga-bez-grananja). U zadatku [Valid Perfect Square](problem:0367#njutn) ni ta provera nije potrebna: pita se samo da li je kvadrat rezultata tačno zadati broj.

## Druge funkcije

Za treći koren je f(r) = r³ − x, a nagib 3r². Sređeno:

```rust
fn cube_root(x: f64) -> f64 {
    let mut root = x.max(1.0);
    for _ in 0..60 {
        root = (2.0 * root + x / (root * root)) / 3.0;
    }
    root
}

assert!((cube_root(27.0) - 3.0).abs() < 1e-12);
```

Kad je nagib drugačiji, i korak je drugi. Za k² + k = 2n nagib je 2k + 1, pa je korak (k² + 2n) / (2k + 1). Tako se broj punih redova stepenica nađe samo celim brojevima, u zadatku [Arranging Coins](problem:0441#njutn).

Recipročna vrednost broja a je nula funkcije 1 / r − a. Sređen korak je `r · (2 − a · r)` i **nema deljenja**. Zato se tako deli tamo gde je množenje jeftino, a deljenja nema:

```rust
let (a, mut r) = (7.0_f64, 0.1_f64);
for _ in 0..6 {
    r *= 2.0 - a * r;
}
assert!((r - 1.0 / 7.0).abs() < 1e-15);
```

## Kada ne pomaže

- **Nema garancije.** Za proizvoljnu funkciju loš početak ume da odvede sve dalje od rešenja ili da se vrti u krug. Kod korena toga nema, jer je funkcija rastuća i svuda savijena na istu stranu.
- **Nagib blizu nule.** Deli se skoro nulom, pa nova pretpostavka odleti daleko.
- **Nagib nije poznat.** Tada se koristi binarna pretraga, kojoj je dovoljno „premalo“ i „previše“. Ona je sporija, ali uvek stigne.

Često se spajaju: polovljenje dok se ne priđe blizu, pa Njutn za ostale cifre.

## Na šta paziti

- **Deljenje nulom.** Nula kao x se kod korena obrađuje posebno.
- **Poređenje decimalnih brojeva.** Uslov `root * root == x` se kod [f64](pojam:f64) možda nikad ne ispuni. Koristi stalan broj koraka ili dozvoljenu razliku.
- **Cena deljenja.** Jedan korak je skuplji od koraka binarne pretrage. Dobitak dolazi od toga što ih je mnogo manje.
