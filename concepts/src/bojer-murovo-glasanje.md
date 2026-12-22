---
title: Boyer-Moore voting
serbian: Bojer-Murovo glasanje
summary: Kandidat i broj glasova; različiti elementi se poništavaju u parovima, pa preživi samo vrednost koja zauzima više od pola.
related: prebrojavanje, hes-tabela, brojanje-bitova-po-mestu, sortiranje, izbor-k-tog-elementa, gruba-sila, niz, eliminacija-kandidata
---
## Čemu služi

Traži se vrednost koja zauzima **više od pola** niza, većinski element, u jednom prolazu i sa O(1) memorije. Niz može da bude i tok: elementi stižu jedan po jedan i ne čuvaju se.

Algoritam su 1981. objavili Robert Bojer i Džej Mur, autori i poznatog algoritma za pretragu teksta.

## Kako radi

Pamte se dva broja: kandidat i broj glasova.

- Kad glasova nema, tekući element postaje kandidat.
- Element jednak kandidatu dodaje glas.
- Različit element oduzima jedan glas.

```rust
fn majority(nums: &[i32]) -> i32 {
    let (mut candidate, mut votes) = (nums[0], 0u32);
    for &x in nums {
        if votes == 0 {
            candidate = x;
        }
        if x == candidate {
            votes += 1;
        } else {
            votes -= 1;
        }
    }
    candidate
}

assert_eq!(majority(&[2, 2, 1, 1, 1, 2, 2]), 2);
assert_eq!(majority(&[5, 1, 5, 2, 2, 7, 2, 2, 2]), 2);
assert_eq!(majority(&[4, 6, 8, 9, 9, 9, 9, 9]), 9);
```

Za 5, 1, 5, 2, 2, 7, 2, 2, 2 kandidat je prvo 5, pa ga 1 poništi; onda opet 5, pa ga poništi 2; onda 2, koga poništi 7; i na kraju 2 sa tri glasa.

```niz
niz | ~5 ~1 ~5 ~2 ~2 ~7 {2} {2} {2}
glasovi | 1 0 1 0 1 0 1 2 3
```

## Zašto je tačno

Zamisli da svaki oduzet glas izbaci **par različitih vrednosti**: tekući element i jedan primerak kandidata. Izbacivanje takvog para čuva većinu. Od n elemenata nestanu dva, a od većinskog najviše jedan; ako je imao više od n/2, ima više od (n − 2)/2.

Sve što nije izbačeno je niz primeraka kandidata, koliko ima glasova. Kad bi kandidat bio pogrešan, većinski element bi bio potpuno izbačen, a to je nemoguće, jer većina ne može da nestane izbacivanjem parova različitih. Kandidat je zato jedini mogući većinski element.

Opšti oblik ovog razmišljanja, izbaci ono što sigurno nije odgovor pa proveri ostatak, je na stranici [Eliminacija kandidata](pojam:eliminacija-kandidata).

## Kad većina nije zagarantovana

Algoritam uvek vrati **neku** vrednost. Bez većine ona ne znači ništa: za 1, 2, 3 ostaje 3. Tada sledi drugi prolaz koji prebroji kandidata:

```rust
fn majority_checked(nums: &[i32]) -> Option<i32> {
    let (mut candidate, mut votes) = (0, 0u32);
    for &x in nums {
        if votes == 0 {
            candidate = x;
        }
        if x == candidate {
            votes += 1;
        } else {
            votes -= 1;
        }
    }
    let count = nums.iter().filter(|&&x| x == candidate).count();
    (count > nums.len() / 2).then_some(candidate)
}

assert_eq!(majority_checked(&[1, 2, 3]), None);
assert_eq!(majority_checked(&[1, 2, 1, 2]), None); // pola nije većina
assert_eq!(majority_checked(&[3, 1, 3]), Some(3));
assert_eq!(majority_checked(&[]), None);
```

Kod toka koji se ne može pročitati dvaput, drugi prolaz nije moguć. Tada algoritam daje samo kandidata, i to je sve što se sa O(1) memorije može znati.

## Uopštenje: više od n/k

Vrednosti koje se javljaju više od n/k puta ima najviše k − 1. Isti postupak sa k − 1 kandidata i brojača (Misra-Gris): nov element dodaje glas svom kandidatu ili zauzima prazno mesto, a kad mesta nema, svi brojači se smanje za jedan. Na kraju se kandidati prebroje. Za k = 3 to je zadatak [Majority Element II](problem:0229#glasanje): umesto parova se izbacuju trojke različitih brojeva, a drugi prolaz je obavezan, jer preživi i onaj ko ima tačno trećinu. Kod više kandidata važan je i redosled provera: prvo jednakost sa svima, pa tek onda prazno mesto. Obrnuto bi ista vrednost mogla da zauzme dva mesta. Ista ideja se koristi za „najčešće stavke“ u velikim tokovima podataka, gde se ne može pamtiti brojač za svaku vrednost.

## Kada ne pomaže

- **Treba najčešća vrednost, a ne većinska.** Najčešća bez većine se ne može naći u O(1) memorije; treba [prebrojavanje](pojam:prebrojavanje).
- **Treba broj ponavljanja svake vrednosti.** Tada je [heš tabela](pojam:hes-tabela) neophodna.
- **Brzina na malim nizovima.** Svaki korak zavisi od prethodnog, pa se petlja ne može ubrzati obradom više elemenata odjednom. Kad je većina izmešana, prosto prebrojavanje prvog elementa često završi brže. Brojke su u [poređenju](problem:0169#bojer_mur).

## Zamke

- **Vraćanje kandidata bez provere** kad većina nije zagarantovana.
- **„Više od pola“ sa celobrojnim deljenjem**: uslov je `count > n / 2`. Za n = 4 dva primerka nisu većina.
- **Glasovi kao `i32` koji odu ispod nule**: oduzima se samo kad je bar jedan glas, pa je `u32` dovoljan i sam čuva tu tvrdnju.

Na sceni [Bojer-Mur](problem:0169#bojer_mur) su poništeni parovi spojeni lukovima, a [Glasanje po bitovima](problem:0169#bitovi) pokazuje drugi način sa O(1) memorije.
