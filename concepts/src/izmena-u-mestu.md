---
title: In-place modification
serbian: Izmena u mestu
summary: Rezultat se upisuje preko ulaza, pa dodatna memorija skoro da nije potrebna.
related: get-or-insert-with, mut-option, povezana-lista, dva-pokazivaca, citanje-i-pisanje, oznaka-u-znaku, ciklicna-zamena, transponovanje
---
## Ideja

Ako ulazni podaci posle funkcije više nikome ne trebaju, njihova memorija može da primi rezultat. Štedi se na dva mesta: ne zauzima se nov prostor i ne kopiraju se vrednosti koje su već na pravom mestu.

Engleski naziv je *in-place*. U opisu zadatka obično piše „uz O(1) dodatne memorije“ ili „izmeni niz koji je dat“.

## Obrtanje niza

Najjednostavniji primer. Krajnji elementi zamene mesta, pa se ide ka sredini:

```niz
početak | [1] 2 3 4 (5)
posle prve zamene | {5} [2] 3 (4) {1}
kraj | {5} {4} {3} {2} {1}
```

```rust
fn reverse(numbers: &mut [i32]) {
    let n = numbers.len();
    for i in 0..n / 2 {
        numbers.swap(i, n - 1 - i);
    }
}

let mut numbers = [1, 2, 3, 4, 5];
reverse(&mut numbers);
assert_eq!(numbers, [5, 4, 3, 2, 1]);
```

U praksi se, naravno, koristi gotova metoda `numbers.reverse()`.

## Glavna opasnost: prepisivanje nepročitanog

Pošto se čita i piše po istoj memoriji, mora da se zna da vrednost koja se briše više nije potrebna. Uobičajena obrazloženja su:

- svako mesto se prvo pročita, pa onda upiše, i posle toga se više ne čita;
- piše se uvek iza mesta do kog se stiglo sa čitanjem, kao kod [dva pokazivača](pojam:dva-pokazivaca) u istom smeru;
- vrednosti se samo razmenjuju (`swap`), pa se nijedna ne gubi.

Ako nijedno od ovih ne može da se primeni, verovatno treba dodatna memorija.

## Kome pripadaju podaci

U mnogim jezicima izmena ulaza ume da iznenadi onoga ko je funkciju pozvao. U Rustu se to vidi iz potpisa:

| Parametar | Šta znači za pozivaoca |
|---|---|
| `&[i32]` | Podaci se samo čitaju, izmena je nemoguća |
| `&mut [i32]` | Funkcija menja podatke, i pozivalac je to izričito dozvolio |
| `Vec<i32>` | Podaci su predati, i pozivalac im više ne pristupa |

U trećem slučaju funkcija sme slobodno da menja ono što je dobila, jer to niko drugi ne može da vidi. Dovoljno je dodati `mut` ispred parametra, što pozivaoca ne zanima:

```rust
fn doubled(mut numbers: Vec<i32>) -> Vec<i32> {
    for n in &mut numbers {
        *n *= 2;
    }
    numbers // ista memorija, nove vrednosti
}

assert_eq!(doubled(vec![2, 4, 9]), [4, 8, 18]);
```

## Koliko se dobija

Složenost vremena obično ostaje ista, ali svaki korak bude jeftiniji, jer nema zauzimanja memorije. U zadatku [Add Two Numbers](problem:0002#u_mestu) je kod lista iste dužine upisivanje zbira u čvorove prve liste oko dva puta brže od pravljenja nove, iako obe verzije rade isto sabiranje. Kad je prva lista mnogo kraća, prednost nestaje, jer većina čvorova ionako mora da se napravi.

Dobitak je najveći kad deo podataka uopšte ne treba dirati. Ako je druga lista kratka, nova lista i dalje mora da prepiše celu prvu, a izmena u mestu stane čim ostatak ostane isti. Za prvu listu od 10.000 cifara to je u merenju bilo nekoliko stotina puta brže.

## Kada je ne koristiti

- Kad originalni podaci trebaju i kasnije. Kopiranje pre izmene poništava uštedu.
- Kad kod postane znatno teži za razumevanje, a ulaz je mali.

Uklanjanje elemenata bez drugog niza je prikazano u zadacima [26](problem:0026#citanje_i_pisanje) i [27](problem:0027#citanje_i_pisanje).

U zadatku [Minimum Path Sum](problem:0064#u_mestu) se preko cena u tabeli upisuju najmanji zbirovi.
