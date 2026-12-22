---
title: Array
serbian: Niz
summary: Elementi poređani jedan do drugog u memoriji, sa pristupom po indeksu u jednom koraku.
related: vec, dva-pokazivaca, gruba-sila, hes-tabela, isecak, citanje-i-pisanje
---
## Šta je niz

Niz je red elemenata istog tipa koji u memoriji stoje jedan odmah iza drugog. Svaki ima svoj redni broj, **indeks**, a brojanje kreće od nule. Niz od šest elemenata zato ima indekse od 0 do 5.

```niz
nums | 3:0 8:1 11:2 [2:3] 7:4 15:5
```

Pošto su svi elementi iste veličine, mesto bilo kog od njih može da se izračuna: početak niza plus indeks puta veličina elementa. Zato čitanje `nums[3]` traje isto kao čitanje `nums[0]`, bez obzira na to koliko je niz dug.

## Šta je brzo, a šta sporo

| Operacija | Cena | Zašto |
|---|---|---|
| Čitanje ili izmena po indeksu | O(1) | Adresa se izračuna direktno |
| Dodavanje na kraj | O(1) u proseku | Ništa se ne pomera |
| Umetanje ili brisanje u sredini | O(n) | Svi elementi iza moraju da se pomere |
| Traženje vrednosti, nesortiran niz | O(n) | Mora da se pogleda svaki element |
| Traženje vrednosti, sortiran niz | O(log n) | Binarna pretraga svaki put odbacuje polovinu |

Iz tabele se vidi gde zadaci sa nizovima obično kriju problem. Indeks je besplatan, ali pitanje „gde je broj 7?“ nije. Veliki deo tehnika postoji da bi se baš to pitanje izbeglo ili ubrzalo.

## Niz u Rustu

Rust ima tri srodna oblika, i korisno ih je razlikovati:

- `[i32; 6]` je niz čija je dužina poznata pri prevođenju i deo je tipa;
- `Vec<i32>` je niz koji može da raste, a elementi su mu na heap-u;
- `&[i32]` je **isečak** (engleski: *slice*), pogled na deo tuđeg niza, bez vlasništva.

```rust
let fixed: [i32; 3] = [3, 8, 11];
let mut growing: Vec<i32> = vec![3, 8, 11];
growing.push(2);

// Funkcija koja prima isečak radi sa oba oblika.
fn sum(numbers: &[i32]) -> i32 {
    numbers.iter().sum()
}

assert_eq!(sum(&fixed), 22);
assert_eq!(sum(&growing), 24);
assert_eq!(sum(&growing[1..3]), 19); // samo 8 i 11
```

Funkciji koja samo čita podatke zato je najbolje dati `&[i32]`. LeetCode potpisi uglavnom primaju `Vec<i32>`, jer su isti za sve jezike.

## Granice niza

Indeks van niza je u Rustu greška koja prekida program, a ne čitanje slučajne memorije. Kad nije sigurno da element postoji, koristi se `get`, koji vraća `Option`:

```rust
let digits = vec![2, 4, 9];

assert_eq!(digits.get(1), Some(&4));
assert_eq!(digits.get(7), None);

// Uobičajen oblik: element ako postoji, inače nula.
let digit = digits.get(7).copied().unwrap_or(0);
assert_eq!(digit, 0);
```

## Na šta paziti

- **Pomeranje indeksa za jedan.** Poslednji element je na `len() - 1`. Za prazan niz je to `0 - 1`, a `usize` nema negativne vrednosti, pa program u razvojnoj verziji staje.
- **Sortiranje briše položaje.** Ako zadatak traži indekse, sortiraj niz indeksa, a ne same vrednosti. Primer je [Two Sum, rešenje sa dva pokazivača](problem:0001#dva_pokazivaca).
- **Dupla petlja.** Dve ugnežđene petlje preko istog niza znače O(n²). Vredi proveriti da li unutrašnja petlja samo nešto traži: ako traži, obično je zamenjuje [heš tabela](pojam:hes-tabela).
