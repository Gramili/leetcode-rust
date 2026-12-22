---
title: Fibonacci numbers
serbian: Fibonačijevi brojevi
summary: Niz u kom je svaki broj zbir prethodna dva. Pojavljuje se kad god do cilja vode tačno dva poslednja koraka.
related: dinamicko-programiranje, memoizacija, rekurzija, stepenovanje-matrice, matematika, katalanovi-brojevi
---
## Šta su

Niz počinje sa 0 i 1, a svaki sledeći je zbir prethodna dva:

```niz
F(0) do F(10) | 0 1 1 2 3 5 8 13 21 34 55
F(10) = F(9) + F(8) | ~0 ~1 ~1 ~2 ~3 ~5 ~8 ~13 (21) (34) {55}
```

```rust
fn fibonacci(n: u32) -> u64 {
    let (mut a, mut b) = (0, 1); // F(0) i F(1)
    for _ in 0..n {
        (a, b) = (b, a + b);
    }
    a
}

assert_eq!(fibonacci(0), 0);
assert_eq!(fibonacci(10), 55);
assert_eq!(fibonacci(46), 1_836_311_903);
```

## Gde se pojavljuju

Kriju se iza svakog pitanja u kom se do rezultata dolazi na **dva načina**, jednim korakom od 1 i jednim od 2:

- na koliko načina se penje uz n stepenika, po jedan ili dva;
- na koliko načina se traka 2 × n popločava dominama: poslednja stoji uspravno (n − 1) ili su poslednje dve položene (n − 2);
- koliko ima nizova nula i jedinica dužine n bez dve susedne jedinice.

Poslednje može i da se prebroji:

```rust
fn without_neighbours(n: u32) -> usize {
    (0_u32..1 << n).filter(|mask| mask & (mask >> 1) == 0).count()
}

let counts: Vec<usize> = (1..=6).map(without_neighbours).collect();
assert_eq!(counts, [2, 3, 5, 8, 13, 21]);
```

Niz je isti, samo je pomeren. To je ujedno i najčešća greška: da li je odgovor F(n), F(n + 1) ili F(n + 2) zavisi od toga kako se broji. Uvek proveri na najmanjim primerima. Kod stepenika, u zadatku [Climbing Stairs](problem:0070#zadatak), to je F(n + 1).

## Koliko brzo rastu

Svaki član je približno 1,618 puta veći od prethodnog. Taj broj je **zlatni presek**, φ = (1 + √5) / 2, i on je rešenje jednačine φ² = φ + 1, a to je isto pravilo „zbir prethodna dva“.

| Tip | Najveći član koji staje |
|---|---|
| `i32` | F(46) = 1.836.311.903 |
| `u32` | F(47) = 2.971.215.073 |
| `i64` | F(92) |
| `u64` | F(93) |
| `u128` | F(186) |

```rust
let (mut a, mut b, mut index) = (0_u64, 1_u64, 1);
while let Some(next) = a.checked_add(b) {
    (a, b) = (b, next);
    index += 1;
}
assert_eq!(index, 93);
```

Ovde se vidi i zamka petlje sa dve promenljive: ona uvek zna i **sledeći** član. Ako traženi staje u tip, sledeći možda ne staje. Oko toga se vrti priča u [izabranom rešenju](problem:0070#dve).

## Četiri načina računanja

| Način | Vreme | Memorija |
|---|---|---|
| Obična [rekurzija](pojam:rekurzija) | O(1,6ⁿ) | O(n) |
| Rekurzija sa [pamćenjem](pojam:memoizacija) | O(n) | O(n) |
| Petlja sa dve promenljive | O(n) | O(1) |
| [Stepenovanje matrice](pojam:stepenovanje-matrice) | O(log n) | O(1) |

Obična rekurzija je spora na poseban način. Njen rezultat nastaje sabiranjem samih jedinica i nula iz polaznih slučajeva, pa poziva ima više nego što iznosi sam odgovor.

## Formula sa zlatnim presekom

Postoji i direktna formula: F(n) je φⁿ / √5, zaokruženo na najbliži ceo broj. Sa decimalnim brojevima radi samo dok ima dovoljno cifara:

```rust
fn by_formula(n: i32) -> u64 {
    let root = 5.0_f64.sqrt();
    (((1.0 + root) / 2.0).powi(n) / root).round() as u64
}

fn exact(n: i32) -> u64 {
    (0..n).fold((0, 1), |(a, b), _| (b, a + b)).0
}

assert!((0..=60).all(|n| by_formula(n) == exact(n)));
assert!((61..=90).any(|n| by_formula(n) != exact(n)));
```

Greška se pojavi bez upozorenja. Formula je zato dobra za procenu veličine, a ne za tačan odgovor.

## Korisne jednakosti

Skok na duplo veći indeks koristi samo dva susedna člana:

- F(2k) = F(k) · (2 · F(k + 1) − F(k))
- F(2k + 1) = F(k)² + F(k + 1)²

```rust
let f = [0_u64, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
let k = 5;
assert_eq!(f[k] * (2 * f[k + 1] - f[k]), f[2 * k]);
assert_eq!(f[k] * f[k] + f[k + 1] * f[k + 1], f[2 * k + 1]);

// Zbir prvih n članova je za jedan manji od člana n + 2.
assert_eq!(f[..=8].iter().sum::<u64>(), f[10] - 1);
```

Odatle dolazi računanje u O(log n). Izvođenje je na stranici o stepenovanju matrice, a korak po korak se vidi u [zadatku sa stepenicama](problem:0070#matrica).

## Kada pravilo nije isto

- **Skokovi 1, 2 ili 3:** sabiraju se poslednja tri člana, pa se pamte tri promenljive.
- **Skokovi sa cenom:** umesto zbira se uzima manja od dve vrednosti. Oblik petlje ostaje isti.
- **Neki stepenici su zabranjeni:** za njih je broj načina nula, a pravilo se ne menja. Stepenovanje matrice tada više ne može da se koristi, jer koraci nisu svi jednaki.
- **Neki koraci su zabranjeni:** odgovarajući sabirak se izostavi. Tako radi [Decode Ways](problem:0091#dve), gde se kroz cifre ide korakom od jedne ili dve, a odgovor je proizvod [Fibonačijevih brojeva](problem:0091#komadi).

## Na šta paziti

- **Dva polazna člana.** Sa samo jednim rekurzija ode u negativne brojeve.
- **Brojanje od nule ili od jedan.** Neki izvori počinju sa 1, 1 umesto 0, 1.
- **Prekoračenje.** Niz raste eksponencijalno, pa i širok tip brzo postane uzak. Zadaci sa velikim n zato traže ostatak pri deljenju, i on se uzima posle svakog sabiranja.
