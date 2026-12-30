---
title: Math
serbian: Matematika
summary: Zadaci u kojima se rešenje zasniva na osobinama brojeva, a ne na strukturi podataka.
related: prenos-cifre, rekurzija, cifra-po-cifra, abs-diff, i64-from, operacije-nad-bitovima, udvostrucavanje, katalanovi-brojevi, brzo-stepenovanje, f64, mnozenje-na-papiru, njutnova-metoda, fibonacijevi-brojevi, kvadratna-jednacina
---
## Šta spada ovde

U ovu temu idu zadaci u kojima glavni korak nije pametna struktura, nego osobina brojeva: rad sa ciframa, deljivost, ostaci, zbirovi nizova, stepeni. Kod je često kratak, a težina je u tome da se osobina uoči i da se pazi na granice tipova.

## Cifre broja

Dve operacije rešavaju većinu zadataka sa ciframa. Ostatak pri deljenju sa 10 daje poslednju cifru, a celobrojno deljenje sa 10 je uklanja.

```rust
/// Cifre od jedinica naviše: 942 daje [2, 4, 9].
fn digits(mut n: u32) -> Vec<u32> {
    let mut out = vec![n % 10];
    n /= 10;
    while n > 0 {
        out.push(n % 10);
        n /= 10;
    }
    out
}

assert_eq!(digits(942), [2, 4, 9]);
assert_eq!(digits(0), [0]); // nula ima jednu cifru, a ne nijednu
```

Obrnuti smer je množenje sa 10 i dodavanje cifre, od najviše ka najnižoj:

```rust
let number = [9, 4, 2].iter().fold(0, |n, d| n * 10 + d);
assert_eq!(number, 942);
```

Cifre tako izlaze od kraja broja. Zato je zapis od jedinica naviše, kao u zadatku [Add Two Numbers](problem:0002#zadatak), zgodan za računanje, iako je za čitanje neobičan.

## Koliko veliki broj staje

| Tip | Najveća vrednost | Približno |
|---|---|---|
| `i32` | 2.147.483.647 | 2 · 10⁹ |
| `i64` | 9.223.372.036.854.775.807 | 9 · 10¹⁸ |
| `u64` | 18.446.744.073.709.551.615 | 1,8 · 10¹⁹ |
| `u128` | 39 cifara | 3,4 · 10³⁸ |

Pre računanja uvek pogledaj ograničenja zadatka. Zbir dva broja do 10⁹ staje u `i32`, a njihov proizvod ne.

Prekoračenje u Rustu ne prolazi uvek isto. U razvojnoj verziji program staje sa porukom, a u `--release` verziji se vrednost podrazumevano „premota“ i dobije se pogrešan broj. Kad je prekoračenje moguće, reci izričito šta želiš:

```rust
let big: i32 = 2_000_000_000;

assert_eq!(big.checked_add(big), None);             // javi da ne staje
assert_eq!(i64::from(big) * 2, 4_000_000_000);      // pređi na veći tip
assert_eq!(big.saturating_add(big), i32::MAX);      // zadrži se na granici
```

## Ostatak kod negativnih brojeva

Operator `%` u Rustu zadržava znak deljenika, pa rezultat može da bude negativan. Za ostatak koji je uvek od 0 do n − 1 služi `rem_euclid`:

```rust
assert_eq!(-7 % 5, -2);
assert_eq!((-7_i32).rem_euclid(5), 3);
```

To je čest uzrok grešaka kad se ostatak koristi kao indeks.

Prelazak na veći tip je opisan na stranici [i64::from](pojam:i64-from), a rastojanje dva broja bez prekoračenja na stranici [abs_diff](pojam:abs-diff).

## Korisne formule

- Zbir prvih n prirodnih brojeva je n · (n + 1) / 2. Zašto, piše na stranici [Gausov zbir](pojam:gausov-zbir).
- Broj parova od n elemenata je n · (n − 1) / 2. Otuda [gruba sila](pojam:gruba-sila) nad parovima ima složenost O(n²).
- Broj cifara raste kao logaritam broja: deset puta veći broj ima samo jednu cifru više.

```rust
let n = 10_000_u64;
assert_eq!(n * (n - 1) / 2, 49_995_000); // parova u nizu od 10.000
```
