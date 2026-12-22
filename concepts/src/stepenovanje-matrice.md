---
title: Matrix exponentiation
serbian: Stepenovanje matrice
summary: Mnogo jednakih koraka se zapiše kao stepen jedne male matrice, a on se izračuna u O(log n) množenja.
related: brzo-stepenovanje, fibonacijevi-brojevi, udvostrucavanje, matrica, dinamicko-programiranje, leading-zeros-i-ilog2
---
## Problem

[Dinamičko programiranje](pojam:dinamicko-programiranje) nad nizom ide korak po korak: novi broj se pravi od nekoliko prethodnih. Za n koraka je to O(n). Ako je n milijarda, to je već sekunda rada, a za 10¹⁸ nikad ne bi stiglo.

Ako je **svaki korak isti**, koraci ne moraju da se rade jedan po jedan.

## Korak kao matrica

Za [Fibonačijeve brojeve](pojam:fibonacijevi-brojevi) se od para (a, b) pravi par (a + b, a). Oba nova broja su zbirovi starih pomnoženih stalnim brojevima, a to je baš množenje matricom:

| Novi broj | puta a | puta b |
|---|---|---|
| prvi = a + b | 1 | 1 |
| drugi = a | 1 | 0 |

Dva koraka su množenje tom matricom dvaput. Pošto kod množenja matrica zagrade ne menjaju rezultat, umesto „n puta pomnoži par“ može „podigni matricu na n, pa pomnoži par jednom“.

## Stepen u O(log n)

Stepen se gradi kvadriranjem, isto kao kod brojeva. To je [brzo stepenovanje](pojam:brzo-stepenovanje), samo je množenje drugačije:

```rust
type M = [[u64; 2]; 2];

fn product(a: M, b: M) -> M {
    let mut out = [[0; 2]; 2];
    for (r, row) in out.iter_mut().enumerate() {
        for (c, cell) in row.iter_mut().enumerate() {
            *cell = a[r][0] * b[0][c] + a[r][1] * b[1][c];
        }
    }
    out
}

fn power(base: M, n: u32) -> M {
    // Jedinična matrica: množenje njome ništa ne menja.
    let mut result = [[1, 0], [0, 1]];
    for place in (0..32 - n.leading_zeros()).rev() {
        result = product(result, result);
        if n >> place & 1 == 1 {
            result = product(result, base);
        }
    }
    result
}

let step = [[1, 1], [1, 0]];
assert_eq!(power(step, 5), [[8, 5], [5, 3]]);
assert_eq!(power(step, 90)[0][1], 2_880_067_194_370_816_120);
assert_eq!(power(step, 0), [[1, 0], [0, 1]]);
```

U stepenu na k su redom F(k + 1), F(k), F(k) i F(k − 1). Bitovi se čitaju od najvišeg, pa eksponent raste ovako:

```niz
n = 13 = 1101 | 1 1 0 1
k posle bita | 1 3 6 {13}
```

## Manje množenja

Opšte množenje matrica 2 × 2 ima osam množenja. Ovde je matrica uvek simetrična, a četvrto polje je razlika prva dva, pa su dovoljna dva broja:

```rust
/// Par F(n), F(n + 1).
fn pair(n: u32) -> (u64, u64) {
    let (mut low, mut high) = (0, 1);
    for place in (0..32 - n.leading_zeros()).rev() {
        let double = low * (2 * high - low);
        let next = low * low + high * high;
        (low, high) = if n >> place & 1 == 1 {
            (next, double + next)
        } else {
            (double, next)
        };
    }
    (low, high)
}

assert_eq!(pair(10), (55, 89));
assert_eq!(pair(0), (0, 1));
```

Tako radi [četvrto rešenje](problem:0070#matrica) zadatka Climbing Stairs. Takvo skraćivanje postoji samo za posebne matrice. Opšti oblik je duži, ali radi za svako pravilo. Sa celom matricom 2 × 2 je napisano [izabrano rešenje](problem:0276#matrica) zadatka Paint Fence, gde korak uz sabiranje ima i množenje brojem boja.

## Kako se matrica sastavi

1. Napiši šta sve korak mora da zna. Ako pravilo gleda tri mesta unazad, stanje su tri broja.
2. Za svaki broj novog stanja napiši od čega se dobija. To je jedan red matrice.
3. Ostali redovi samo prepisuju stare brojeve na sledeće mesto.

Primer sa skokovima od 1, 2 ili 3 stepenika i matricom proizvoljne veličine:

```rust
fn product(a: &[Vec<u64>], b: &[Vec<u64>]) -> Vec<Vec<u64>> {
    let n = a.len();
    let mut out = vec![vec![0; n]; n];
    for r in 0..n {
        for c in 0..n {
            out[r][c] = (0..n).map(|k| a[r][k] * b[k][c]).sum();
        }
    }
    out
}

// Stanje je (načini(k), načini(k - 1), načini(k - 2)).
let step = vec![
    vec![1, 1, 1], // novi je zbir sva tri
    vec![1, 0, 0], // stari se pomeraju za jedno mesto
    vec![0, 1, 0],
];
let two = product(&step, &step);
let four = product(&two, &two);
// Polazno stanje za k = 0 je (1, 0, 0), pa je odgovor prvo polje.
assert_eq!(four[0][0], 7);
```

Četiri stepenika sa takvim skokovima zaista imaju sedam načina.

## Zašto je tačno

Dovoljna je jedna osobina: (A · B) · C = A · (B · C). Zbog nje Aᵏ · Aᵐ = Aᵏ⁺ᵐ, pa stepeni smeju da se sastavljaju kojim god redom. Množenje matrica nije zamenljivo, A · B obično nije B · A, ali ovde se množe samo stepeni **iste** matrice, i za njih redosled nije bitan.

## Složenost

Za matricu s × s je jedno množenje O(s³), a treba ih najviše dva po bitu. Ukupno je **O(s³ · log n)**.

To raste brzo sa veličinom stanja. Za stanje od 100 brojeva je jedno množenje milion operacija, pa se ovaj način isplati tek kad je n mnogo veće od s².

## Kada ne pomaže

- **Koraci nisu isti.** Ako pravilo zavisi od mesta, na primer od cene k-tog stepenika, svaka matrica je druga i nema šta da se kvadrira.
- **Pravilo nije linearno.** Zbir i množenje stalnim brojem mogu. Proizvod dva člana niza ne može.
- **n je malo.** Za n = 45 petlja sa dve promenljive je jednako brza, a mnogo kraća.

Umesto zbira i proizvoda može da stoji i najmanje i zbir. Tada stepen matrice daje najkraće puteve sa tačno n koraka.

## Na šta paziti

- **Prekoračenje.** Rezultat za veliko n skoro nikad ne staje u tip. Zadaci traže ostatak, na primer sa 1.000.000.007, i on se uzima posle svakog množenja. Proizvod dva ostatka mora da stane u `u64`.
- **Poslednje kvadriranje.** Kad se bitovi čitaju od najnižeg, uobičajena petlja na kraju kvadrira bazu još jednom, uzalud, i tu može da prekorači. Čitanje od najvišeg taj problem nema.
- **Pomeren indeks.** Da li je odgovor u polju za k, k − 1 ili k + 1 proveri na n = 1 i n = 2.
