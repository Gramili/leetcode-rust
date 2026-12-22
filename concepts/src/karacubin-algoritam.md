---
title: Karatsuba algorithm
serbian: Karacubin algoritam
summary: Množi dugačke brojeve sa tri manja množenja umesto četiri, pa je brži od školskog postupka.
related: podeli-pa-vladaj, mnozenje-na-papiru, rekurzija, matematika
---
## Ideja

Presecimo dva broja na pola. Na primer, 1234 = 12 · 100 + 34 i 5678 = 56 · 100 + 78. Proizvod je tada:

**12·56** · 10000 + (**12·78** + **34·56**) · 100 + **34·78**

To su četiri množenja upola kraćih brojeva, dakle isti posao kao bez podele. Ali srednji zbir može da se dobije i bez dva nova množenja:

- 12·78 + 34·56 = (12 + 34) · (56 + 78) − 12·56 − 34·78
- to je 46·134 − 672 − 2652
- dakle 6164 − 672 − 2652 = 2840

Proizvodi 12 · 56 i 34 · 78 su već izračunati. Ostaju **tri** množenja i nekoliko sabiranja.

```rust
let (a1, a0, b1, b0) = (12, 34, 56, 78);

let high = a1 * b1;
let low = a0 * b0;
let middle = (a1 + a0) * (b1 + b0) - high - low;

assert_eq!(middle, a1 * b0 + a0 * b1);
assert_eq!(high * 10_000 + middle * 100 + low, 1234 * 5678);
```

## Zašto je to mnogo

Ušteda od jedne četvrtine zvuči skromno, ali se ponavlja na svakom nivou. Svaka od polovina se seče na isti način:

| Dužina | Školski | Karacuba |
|---|---|---|
| 1 | 1 | 1 |
| 2 | 4 | 3 |
| 4 | 16 | 9 |
| 8 | 64 | 27 |
| 1.024 | 1.048.576 | 59.049 |

Za dvostruko duže brojeve školski postupak ima četiri puta više posla, a ovaj tri puta. Otuda složenost O(n^log₂ 3), što je približno O(n^1,59).

Do 1960. se verovalo da je O(n²) najbolje moguće. Anatolij Karacuba, tada student, opovrgao je to za nedelju dana pošto je pretpostavku čuo na seminaru.

## Kod

Najlakše je raditi sa nizovima mesta bez prenosa, a prenos ostaviti za kraj. Tada su sabiranje i oduzimanje samo petlje po mestima, a mesta smeju da budu i veća od osnove.

```rust
/// Proizvod dva niza iste dužine; mesta idu od najnižeg.
fn product(a: &[i64], b: &[i64]) -> Vec<i64> {
    let n = a.len();
    let mut out = vec![0; 2 * n];
    if n <= 16 {
        for (i, x) in a.iter().enumerate() {
            for (j, y) in b.iter().enumerate() {
                out[i + j] += x * y;
            }
        }
        return out;
    }

    let half = n / 2;
    // Zbir nižeg i višeg dela; viši može da bude duži za jedno mesto.
    let both = |v: &[i64]| -> Vec<i64> {
        let mut sum = v[half..].to_vec();
        for (cell, x) in sum.iter_mut().zip(&v[..half]) {
            *cell += x;
        }
        sum
    };

    let low = product(&a[..half], &b[..half]);
    let high = product(&a[half..], &b[half..]);
    let mixed = product(&both(a), &both(b));

    for (i, x) in low.iter().enumerate() {
        out[i] += x;
        out[i + half] -= x;
    }
    for (i, x) in high.iter().enumerate() {
        out[i + 2 * half] += x;
        out[i + half] -= x;
    }
    for (i, x) in mixed.iter().enumerate() {
        out[i + half] += x;
    }
    out
}

// 111…1 (40 jedinica) na kvadrat, bez prenosa: 1, 2, 3, ... 40, ... 2, 1
let ones = vec![1; 40];
let square = product(&ones, &ones);
assert_eq!(&square[..4], [1, 2, 3, 4]);
assert_eq!(square[39], 40);
assert_eq!(square[78], 1);
```

Isto množi i polinome: mesto k je koeficijent uz x na k. Broj je samo polinom u kom je x jednako osnovi.

## Kada se isplati

Svaki nivo pravi nove nizove, dva zbira i tri prolaza za sastavljanje. Za kratke brojeve to košta više od množenja koje se uštedi. Zato svaki ozbiljan program ispod neke dužine prelazi na [školski postupak](pojam:mnozenje-na-papiru).

U zadatku [Multiply Strings](problem:0043#karacuba) je granica 200 cifara, i tamo je obično množenje u blokovima brže. Karacubin postupak ga u merenju stigne tek na nekoliko hiljada cifara. To je dobar primer da **bolja složenost ne znači i brži program** kad ulaz ima malu gornju granicu.

## Zamke

- **Različite dužine.** Kratak broj dopunjen nulama do dužine dugog daje mnogo uzaludnog posla. Bolje je duži podeliti na delove veličine kraćeg.
- **Neparna dužina.** Viši deo je duži za jedno mesto, pa zbirove treba praviti prema dužem.
- **Rast međurezultata.** Zbir polovina može da bude dvostruko veći od ulaza, i to na svakom nivou. Tip mora da ima prostora za to.
- **Negativni brojevi.** U nizu bez prenosa mesto privremeno može da bude negativno, pa tip treba da bude označen.

## Srodno

Isti trik, manje množenja po cenu više sabiranja, postoji i za matrice: Štrasenov algoritam množi dve matrice 2 × 2 sa sedam množenja umesto osam. Oba su primer za [Podeli pa vladaj](pojam:podeli-pa-vladaj) kod kog dobitak ne dolazi od same podele, nego od manjeg broja delova.

## Složenost

Vreme O(n^1,59), dodatna memorija O(n).
