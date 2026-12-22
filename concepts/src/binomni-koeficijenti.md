---
title: Binomial coefficients
serbian: Binomni koeficijenti
summary: C(n, k) je broj načina da se od n stvari izabere k; računa se sabiranjem, množenjem ili iz Paskalovog trougla.
related: kombinacije, faktorijel, matematika, kretanje-po-mrezi, ukljucivanje-i-iskljucivanje, katalanovi-brojevi, podskupovi
---
## Šta broji

C(n, k), čita se „n nad k“, je broj načina da se od n različitih stvari izabere njih k, kad redosled izbora nije važan. Od pet slova A, B, C, D, E se dva mogu izabrati na C(5, 2) = 10 načina.

Važnije od definicije je prepoznati gde se izbor krije:

| Pitanje | Šta se bira | Broj |
|---|---|---|
| Nizovi od n bitova sa tačno k jedinica | mesta za jedinice | C(n, k) |
| Putevi kroz tabelu m × n, samo udesno i nadole | koraci koji idu nadole | C(m + n − 2, m − 1) |
| Parovi od n ljudi | dvoje ljudi | C(n, 2) |

Drugi red je zadatak [Unique Paths](problem:0062#formula). Put se zapiše kao niz strelica, i potpuno je određen mestima na kojima stoji ↓.

## Paskalov trougao

Izdvoj jednu stvar. Ili je izabrana, pa od ostalih n − 1 treba još k − 1, ili nije, pa od ostalih treba svih k:

**C(n, k) = C(n − 1, k − 1) + C(n − 1, k)**

Svaki broj je zbir dva broja iz reda iznad:

```niz
n = 0 | 1
n = 1 | 1 1
n = 2 | 1 2 1
n = 3 | 1 (3) (3) 1
n = 4 | 1 4 {6} 4 1
```

```rust
fn pascal(last: usize) -> Vec<Vec<u64>> {
    let mut rows = vec![vec![1]];
    for n in 1..=last {
        let up = &rows[n - 1];
        let mut row = vec![1; n + 1]; // na krajevima su uvek jedinice
        for k in 1..n {
            row[k] = up[k - 1] + up[k];
        }
        rows.push(row);
    }
    rows
}

let rows = pascal(10);
assert_eq!(rows[4], [1, 4, 6, 4, 1]);
assert_eq!(rows[10][5], 252);
assert_eq!(rows[10].iter().sum::<u64>(), 1 << 10); // svi podskupovi
```

Baš ovaj trougao, red po red, traži zadatak [Pascal's Triangle](problem:0118#iz_reda_iznad). Tamo je sabiranje iz reda iznad izabrano ispred formule, jer ionako trebaju svi brojevi.

Trougao se isplati kad treba **mnogo** koeficijenata. Uz to koristi samo sabiranje, pa radi i po modulu, i sa namernim prelivanjem. Tako se koristi u zadatku [Unique Paths II](problem:0063#oduzimanje).

## Jedan red, bez ostatka trougla

Kad treba samo red n, ostali redovi ne moraju da se čuvaju. Jedan niz se prepisuje preko sebe, ali **od kraja ka početku**. Tada su oba broja koja se sabiraju još iz starog reda:

```niz
red 3          | 1 3 3 1 ~1
mesto 3        | 1 3 (3) [4] ~1
mesto 2        | 1 (3) [6] 4 ~1
mesto 1        | (1) [4] 6 4 ~1
```

```rust
fn row_by_adding(n: usize) -> Vec<u32> {
    let mut row = vec![1; n + 1];
    for size in 2..=n {
        for k in (1..size).rev() {
            row[k] += row[k - 1];
        }
    }
    row
}

assert_eq!(row_by_adding(4), [1, 4, 6, 4, 1]);
```

Još kraći put ne prolazi kroz prethodne redove uopšte. Susedni brojevi u istom redu se razlikuju za jedan razlomak, a druga polovina je ogledalo prve:

**C(n, k) = C(n, k − 1) · (n − k + 1) / k**

```rust
fn row_by_ratio(n: usize) -> Vec<u32> {
    let mut row = vec![1; n + 1];
    let mut value = 1_u64;
    for k in 1..=n / 2 {
        value = value * (n - k + 1) as u64 / k as u64;
        row[k] = value as u32;
        row[n - k] = value as u32;
    }
    row
}

assert_eq!(row_by_ratio(6), [1, 6, 15, 20, 15, 6, 1]);
assert_eq!(row_by_ratio(33)[16], 1_166_803_110);
```

Promenljiva `value` je `u64` iako svaki broj staje u `u32`. U redu 33 proizvod pre deljenja stigne do 18 668 849 760. Oba načina, korak po korak i sa merenjem, su u zadatku [Pascal's Triangle II](problem:0119#pola_reda).

## Jedan koeficijent: množi pa deli

Za jedan broj trougao nije potreban:

```rust
fn choose(n: u64, k: u64) -> u64 {
    if k > n {
        return 0;
    }
    let k = k.min(n - k); // C(n, k) = C(n, n − k), pa uzmi kraći račun
    (1..=k).fold(1, |value, i| value * (n - k + i) / i)
}

assert_eq!(choose(5, 2), 10);
assert_eq!(choose(8, 2), 28); // putevi kroz tabelu 3 x 7
assert_eq!(choose(32, 16), 601_080_390);
assert_eq!(choose(3, 5), 0);
```

Posle kruga i promenljiva sadrži C(n − k + i, i), dakle uvek ceo broj. Deljenje zato nema ostatka, ali samo ako dolazi **posle** množenja:

```rust
let (n, k) = (7_u64, 3_u64);
let right = (1..=k).fold(1, |value, i| value * (n - k + i) / i);
let wrong = (1..=k).fold(1, |value, i| value * ((n - k + i) / i));
assert_eq!((right, wrong), (35, 30)); // 5 · 6 · 7 / 6, prema 5 · 3 · 2
```

## Zašto ne faktorijeli

Školska formula n! / (k! · (n − k)!) je tačna, ali [faktorijel](pojam:faktorijel) 21! već ne staje u `u64`. Rezultat bi stao, a međurezultat ne. Postupak iznad drži brojeve blizu konačnog rezultata: najveći proizvod je rezultat puta i.

```rust
let factorial = |n: u64| (1..=n).try_fold(1_u64, |f, x| f.checked_mul(x));
assert!(factorial(20).is_some());
assert!(factorial(21).is_none()); // a C(21, 10) je samo 352 716
```

Faktorijeli se vraćaju kad se traži ostatak po prostom modulu i kad upita ima mnogo. Tada se oni izračunaju jednom po modulu, a deljenje se zameni množenjem inverznim brojem, koji se dobija [brzim stepenovanjem](pojam:brzo-stepenovanje).

## Korisne osobine

- **Simetrija:** C(n, k) = C(n, n − k). Izabrati ko ide je isto što i izabrati ko ostaje.
- **Zbir reda:** C(n, 0) + … + C(n, n) = 2ⁿ, jer je to broj svih podskupova.
- **Najveći je u sredini:** C(2n, n) je nešto manje od 4ⁿ. Zato pretrage koje biraju polovinu elemenata rastu skoro kao 4ⁿ.

Iz njih nastaju i [Katalanovi brojevi](pojam:katalanovi-brojevi): C(2n, n) / (n + 1).

## Na šta paziti

- Traži se **broj** izbora. Ako treba ispisati same izbore, to je stranica [Kombinacije](pojam:kombinacije), i vreme je srazmerno njihovom broju.
- Formula važi samo kad je svaki izbor dozvoljen. Prepreke, zabranjeni parovi ili ponavljanja traže doradu, na primer [oduzimanje loših](pojam:ukljucivanje-i-iskljucivanje).
- Računanje u `f64` daje približan broj. Iznad 2⁵³ ni zaokruživanje ne vraća tačan rezultat.
