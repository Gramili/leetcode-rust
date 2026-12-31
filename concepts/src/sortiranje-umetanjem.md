---
title: Insertion sort
serbian: Sortiranje umetanjem
summary: Uzimaj elemente jedan po jedan i svaki umetni na pravo mesto u već uređen deo.
related: sortiranje, sortiranje-spajanjem, binarna-pretraga, vec-insert, povezana-lista, partition-point
---
## Ideja

Tako se sređuju karte u ruci. Karte se podižu jedna po jedna, i svaka se gurne tamo gde joj je mesto. Karte u ruci su zato uvek uređene, a kad se špil isprazni, uređena je cela ruka.

Algoritam deli podatke na dva dela: **uređen** deo na početku i **neobrađen** ostatak. Na početku uređeni deo ima jedan element, jer je jedan element uvek uređen. Svaki korak uzme prvi neobrađeni element i umetne ga u uređeni deo, pa uređeni deo raste za jedan.

```niz
uređeno 3, sledeći 7 | {3} [7] 1 5
uređeno 3 7, sledeći 1 | {3} {7} [1] 5
uređeno 1 3 7, sledeći 5 | {1} {3} {7} [5]
gotovo | {1} {3} {5} {7}
```

## Kod za niz

U nizu se mesto traži **od kraja** uređenog dela. Dok je element levo veći od novog, on se pomeri za jedno polje udesno. Kad više nije veći, novi staje u rupu.

```rust
fn insertion_sort(v: &mut [i32]) {
    for i in 1..v.len() {
        let new = v[i];
        let mut j = i;
        // Veći od novog se pomeraju udesno, za jedno polje.
        while j > 0 && v[j - 1] > new {
            v[j] = v[j - 1];
            j -= 1;
        }
        v[j] = new; // rupa koja je ostala je mesto novog
    }
}

let mut v = [3, 7, 1, 5, 3];
insertion_sort(&mut v);
assert_eq!(v, [1, 3, 3, 5, 7]);
```

## Zašto je tačno

Posle i-tog koraka važi: prvih i + 1 elemenata su isti oni koji su bili tu na početku, samo uređeni. Novi element se pomera ulevo dok god je levo od njega veći, pa staje iza svih manjih ili jednakih i ispred svih većih. Uređenost ostaje, a deo raste. Kad obuhvati ceo niz, niz je uređen.

Pošto se staje kod prvog koji **nije veći**, jednaki elementi ostaju redom kojim su došli: sortiranje je **stabilno**.

## Cena

Svaki novi element se poredi sa onoliko elemenata koliko ih ima veće od njega levo. To je broj [inverzija](pojam:inverzije): parova koji stoje pogrešnim redom.

| Ulaz | Pomeranja | Ukupno |
|---|---|---|
| već uređen | nijedno | O(n) |
| skoro uređen, svaki najviše k mesta od svog | najviše k po elementu | O(n · k) |
| nasumičan | u proseku pola uređenog dela | O(n²) |
| obrnut | ceo uređeni deo | O(n²) |

Za 5.000 nasumičnih elemenata to je oko 6,25 miliona pomeranja. Sortiranje u O(n log n) radi oko 60.000 poređenja.

Zato sortiranje umetanjem nije za velike podatke, ali je odlično za **male** delove i za **skoro uređene** podatke: tamo nema troška pripreme i radi redom kroz memoriju. Biblioteke ga koriste baš tako, za kratke delove unutar bržih algoritama.

## Binarno umetanje

Uređeni deo je uređen, pa mesto može da se nađe [binarnom pretragom](pojam:binarna-pretraga), u log n poređenja. Pomeranja ostaje isto toliko, ali se radi jednim kopiranjem memorije, što [Vec::insert](pojam:vec-insert) i radi.

```rust
fn binary_insertion_sort(input: &[i32]) -> Vec<i32> {
    let mut sorted = Vec::with_capacity(input.len());
    for &x in input {
        // Iza svih manjih ili jednakih: stabilno.
        let at = sorted.partition_point(|&y| y <= x);
        sorted.insert(at, x);
    }
    sorted
}

assert_eq!(binary_insertion_sort(&[3, 7, 1, 5, 3]), [1, 3, 3, 5, 7]);
```

Složenost je i dalje O(n²), ali u praksi je ovo višestruko brže kad su poređenja skupa ili kad se umeće u listu: u zadatku [Insertion Sort List](problem:0147#binarno) je na 5.000 nasumičnih čvorova bilo jedanaest puta brže od umetanja u samu listu.

## U povezanoj listi

[Povezana lista](pojam:povezana-lista) obrće troškove. Umetanje je jeftino, promena dve veze, i ništa se ne pomera. Ali traženje mesta je skupo: nema puta unazad, pa se mesto traži **od početka** uređene liste, a nema ni binarne pretrage, jer se do sredine ne stiže odmah.

Posledica je neočekivana: rastući ulaz, najbolji slučaj za niz, za listu je najgori, jer svaki novi ide do kraja. Lek je da se pamti mesto poslednjeg umetanja, pa kad novi nije manji od prethodnog, potraga kreće odatle. To se vidi u sceni [Od poslednjeg mesta](problem:0147#od_poslednjeg), a obično umetanje od početka u sceni [Od početka](problem:0147#od_pocetka).

## Zamke

- **Pomeranje pre čuvanja.** U nizu se novi element mora sačuvati u promenljivoj pre pomeranja, jer prvo pomeranje prepiše baš njegovo polje.
- **Strogo ili ne.** Uslov `v[j - 1] > new` čuva stabilnost. Sa `>=` bi jednaki menjali redosled, i radilo bi se više pomeranja.
- **Velik ulaz.** Kvadratna cena se ne vidi na sto elemenata, a na sto hiljada je deset milijardi koraka. Za veliki ulaz treba [sortiranje spajanjem](pojam:sortiranje-spajanjem) ili gotov `sort`.

## U Rustu

U pravom programu se piše `v.sort()`. On za kratke delove sam koristi umetanje, a prepoznaje i već uređene delove ulaza, pa je skoro uređen niz brz i bez ručnog umetanja. Više na stranici [Sortiranje](pojam:sortiranje). Zamene, pomeranja, binarno umetanje i shell sort su jedni pored drugih, sa merenjem, na stranici [Insertion sort](celina:algorithms/insertion_sort).
