---
title: Fast exponentiation
serbian: Brzo stepenovanje
summary: Stepen sa ogromnim izložiocem u nekoliko desetina množenja, preko kvadriranja i bitova izložioca.
related: pow, udvostrucavanje, operacije-nad-bitovima, pomeranje-bitova, podeli-pa-vladaj, f64, matematika, unsigned-abs, pretraga-bez-grananja, stepenovanje-matrice, leading-zeros-i-ilog2, ojlerova-teorema
---
## Problem

Stepen xⁿ je po definiciji n množenja. Za n = 1.000 to je prihvatljivo, a za n od dve milijarde nije. Brzo stepenovanje isti posao radi u najviše dva množenja po **bitu** izložioca, pa ih ni za dve milijarde nema više od 64.

## Dva načina da se ideja ispriča

**Polovljenje.** Parni stepen je kvadrat polovine: x¹² = (x⁶)². Neparni je isto to, uz još jedan činilac: x¹³ = (x⁶)² · x. Polovina se računa na isti način, sve do x⁰ = 1.

**Bitovi.** Broj 13 je binarno `1101`, dakle 8 + 4 + 1. Zato je x¹³ = x⁸ · x⁴ · x. Stepeni x, x², x⁴, x⁸ nastaju jedan iz drugog, kvadriranjem:

```niz
kvadrati | (x):1 x²:0 (x⁴):1 (x⁸):1
```

Ispod svakog kvadrata je odgovarajući bit izložioca 13, od najnižeg. Množe se samo obeleženi.

To je isti postupak, jednom ispričan odozgo, a jednom odozdo. Prvi se prirodno piše [rekurzijom](pojam:rekurzija), a drugi petljom.

## Kod

```rust
fn power(mut base: u64, mut exponent: u32) -> u64 {
    let mut result = 1;
    while exponent > 0 {
        if exponent & 1 == 1 {
            result *= base; // ovaj kvadrat ulazi u proizvod
        }
        exponent >>= 1;
        if exponent > 0 {
            base *= base; // sledeći kvadrat
        }
    }
    result
}

assert_eq!(power(3, 13), 1_594_323);
assert_eq!(power(7, 0), 1);
assert_eq!(power(2, 63), 1 << 63);
```

Drugi `if` izostavlja poslednje kvadriranje, koje nikome ne treba. Kod celih brojeva je važan: za 2⁶³ bi se baza na kraju kvadrirala na 2⁶⁴, što u `u64` ne staje.

## Zašto je tačno

U svakom krugu važi ista jednakost:

**result · (base na exponent) = traženi stepen**

Na početku je `result` 1, pa je jednakost očigledna. Kad je izložilac neparan, jedan činilac prelazi iz stepena u `result`. Zatim se baza kvadrira, a izložilac prepolovi, i vrednost stepena se ne menja. Na kraju je izložilac 0, pa je ceo odgovor u `result`.

## Ostatak pri deljenju

Najčešća upotreba nije sam stepen, nego njegov ostatak. Broj 3¹⁰⁰⁰ ima 478 cifara, ali ostatak pri deljenju sa milion je mali. Dovoljno je da se ostatak uzme posle svakog množenja:

```rust
fn power_mod(mut base: u64, mut exponent: u64, modulus: u64) -> u64 {
    let mut result = 1 % modulus;
    base %= modulus;
    while exponent > 0 {
        if exponent & 1 == 1 {
            result = result * base % modulus;
        }
        base = base * base % modulus;
        exponent >>= 1;
    }
    result
}

assert_eq!(power_mod(3, 5, 100), 43); // 243
// Mala Fermaova teorema: za prost p, a^(p-1) ima ostatak 1.
assert_eq!(power_mod(123_456, 1_000_000_006, 1_000_000_007), 1);
```

Proizvod dva ostatka mora da stane u tip. Za `u64` to znači da modul sme da bude najviše oko četiri milijarde. Za veće se međurezultat računa u `u128`.

Izraz `1 % modulus` na početku nije greška. Za modul 1 svaki ostatak je 0, pa i rezultat mora da bude 0.

Kad ni sam izložilac ne staje u tip, nego je dat kao niz cifara, ide se po ciframa umesto po bitovima: dosadašnji rezultat na deseti, puta osnova na novu cifru. Tako radi [Super Pow](problem:0372#kvadriranje_po_cifri). Ako se prosti činioci modula znaju, izložilac može i da se skrati pre stepenovanja, o čemu govori [Ojlerova teorema](pojam:ojlerova-teorema).

## Nisu potrebni brojevi

Postupak koristi samo to da se stvari množe i da zagrade ne menjaju rezultat. Zato radi i za matrice. Poznat primer je Fibonačijev niz, čiji je n-ti član zapisan u n-tom stepenu male matrice:

```rust
type M = [[u64; 2]; 2];

fn product(a: M, b: M) -> M {
    let cell = |r: usize, c: usize| a[r][0] * b[0][c] + a[r][1] * b[1][c];
    [[cell(0, 0), cell(0, 1)], [cell(1, 0), cell(1, 1)]]
}

fn fibonacci(mut n: u32) -> u64 {
    let (mut result, mut square) = ([[1, 0], [0, 1]], [[1, 1], [1, 0]]);
    while n > 0 {
        if n & 1 == 1 {
            result = product(result, square);
        }
        n >>= 1;
        if n > 0 {
            square = product(square, square);
        }
    }
    result[0][1]
}

assert_eq!(fibonacci(10), 55);
assert_eq!(fibonacci(90), 2_880_067_194_370_816_120);
```

Umesto devedeset sabiranja dovoljno je sedam krugova. Jedinica je ovde jedinična matrica, a ne broj 1. Više o tome je na stranici [Stepenovanje matrice](pojam:stepenovanje-matrice).

## Decimalni brojevi

U zadatku [Pow(x, n)](problem:0050#kvadriranje) je osnova [f64](pojam:f64). Tu se pojavljuju dve stvari kojih kod celih brojeva nema.

**Negativan izložilac.** Računa se stepen sa pozitivnim, pa se uzme recipročna vrednost. Pozitivan par broja `i32::MIN` ne postoji u istom tipu, pa se koristi [unsigned_abs](pojam:unsigned-abs).

**Greška raste.** Kvadriranje udvostruči i relativnu grešku. Ona iz prvog kruga se zato do kraja uveća otprilike n puta. Za izložilac od hiljadu to ne smeta, a za milijardu ostaje oko sedam tačnih cifara.

## Bez grananja

Bitovi izložioca su za procesor nasumični, pa uslov `if exponent & 1 == 1` često pogrešno predvidi. Kod decimalnih brojeva je množenje jeftinije od promašaja, pa se isplati množiti uvek, makar jedinicom:

```rust
fn power(x: f64, n: u32) -> f64 {
    let (mut rest, mut square, mut result) = (n, x, 1.0);
    while rest > 0 {
        result *= [1.0, square][(rest & 1) as usize];
        square *= square;
        rest >>= 1;
    }
    result
}

assert_eq!(power(1.5, 5), 7.59375);
```

Isti razlog je objašnjen na stranici [Pretraga bez grananja](pojam:pretraga-bez-grananja).

## Veza sa udvostručavanjem

Ako se množenje zameni sabiranjem, dobije se proizvod umesto stepena: 13 · x = 8x + 4x + x. To je [udvostručavanje](pojam:udvostrucavanje), poznato i kao rusko množenje. Razlika je samo u operaciji.

## Zamke

- **Dva poziva umesto jednog.** Izraz `power(x, n / 2) * power(x, n / 2)` istu polovinu računa dvaput i vraća O(n). Polovina mora da se sačuva.
- **Prekoračenje.** Stepeni rastu brzo. Za tačan rezultat koji možda ne staje koristi `checked_pow`.
- **Izložilac nula.** Petlja se ne izvrši nijednom, i 1 je tačan odgovor. Ne treba poseban slučaj.

## Složenost

O(log n) množenja: po jedno kvadriranje za svaki bit i još najviše toliko množenja. Memorija je O(1) za petlju, a O(log n) za rekurziju. Kad množenje nije jeftino, na primer kod brojeva od hiljadu cifara, ukupnu cenu određuju poslednja, najveća množenja.

Oba smera čitanja bitova, jedan pored drugog i izmerena po modulu od 64 bita, su na stranici [Fast exponentiation](celina:algorithms/fast_exponentiation). Tamo je i zašto trajanje odaje izložilac.
