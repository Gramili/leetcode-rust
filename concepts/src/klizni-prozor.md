---
title: Sliding window
serbian: Klizni prozor
summary: Dva indeksa drže početak i kraj neprekidnog dela niza i pomeraju se samo napred.
related: dva-pokazivaca, hashset, direktno-adresiranje, tekst, prebrojavanje, kotrljajuci-hes, vecdeque, is-some-and-i-is-none-or, monotoni-red, kruzni-bafer
---
## Ideja

Mnogi zadaci traže najduži, najkraći ili najbolji **neprekidan** deo niza ili teksta. Takvih delova ima oko n²/2. Klizni prozor ih ne nabraja. Pamti samo jedan deo, od L do R, i menja ga korak po korak: desni kraj dodaje elemente, a levi ih izbacuje.

```niz
prozor se širi | [2]:L [1] [5]:R 1 3 2
širi se dalje | [2]:L [1] [5] [1]:R 3 2
skraćuje se sleva | ~2 [1]:L [5] [1]:R 3 2
```

Sve što je potrebno znati o prozoru, zbir, broj različitih elemenata ili nešto treće, održava se usput. Kad element uđe, doda se; kad izađe, oduzme se. Ništa se ne računa ispočetka.

## Prozor stalne dužine

Najjednostavniji oblik. Traži se najveći zbir k uzastopnih brojeva. Susedni prozori se razlikuju u samo dva elementa:

```rust
fn best_sum(numbers: &[i32], k: usize) -> Option<i32> {
    if k == 0 || numbers.len() < k {
        return None;
    }
    let mut sum: i32 = numbers[..k].iter().sum();
    let mut best = sum;
    for right in k..numbers.len() {
        // Uđe desni element, izađe levi.
        sum += numbers[right] - numbers[right - k];
        best = best.max(sum);
    }
    Some(best)
}

assert_eq!(best_sum(&[2, 1, 5, 1, 3, 2], 3), Some(9)); // 5 + 1 + 3
assert_eq!(best_sum(&[2, 1], 3), None);
```

Zbir se održava lako jer sabiranje ima obrnutu operaciju: ko izađe, oduzme se. Najveći broj to nema. Kad on izađe iz prozora, iz njega se ne vidi ko je sledeći. Za to služi [monotoni red](pojam:monotoni-red), a kad je ceo niz poznat i podela na [blokove](problem:0239#blokovi).

Kad brojevi stižu jedan po jedan, niza nema, pa prozor mora sam da zapamti ko treba da izađe. Za to služi [kružni bafer](pojam:kruzni-bafer), na delu u zadatku [Moving Average from Data Stream](problem:0346#kruzni_bafer).

Kad se o prozoru pamti više brojeva, ne moraju svi da se proveravaju posle svakog pomeranja. U zadatku [Find All Anagrams](problem:0438#stalna_sirina) se uz 26 brojača čuva i koliko njih nije na traženoj vrednosti. Pomeranje menja najviše dva, pa je odgovor uvek jedno poređenje sa nulom.

## Prozor promenljive dužine

Ovde se levi kraj pomera samo kad prozor prestane da ispunjava uslov. Kostur je uvek isti:

1. Desni kraj doda jedan element.
2. **Dok** prozor nije ispravan, levi kraj izbacuje elemente.
3. Prozor je ispravan, pa se uporedi sa najboljim.

Najduži deo čiji zbir nije veći od granice, za brojeve koji nisu negativni:

```rust
fn longest_within(numbers: &[u32], limit: u32) -> usize {
    let (mut left, mut sum, mut best) = (0, 0, 0);
    for (right, &x) in numbers.iter().enumerate() {
        sum += x;
        while sum > limit {
            sum -= numbers[left];
            left += 1;
        }
        best = best.max(right + 1 - left);
    }
    best
}

assert_eq!(longest_within(&[2, 1, 5, 1, 3, 2], 7), 3); // 1 + 5 + 1
assert_eq!(longest_within(&[9, 9], 5), 0); // prozor sme da bude prazan
```

## Zašto levi kraj ne mora nazad

Tehnika se oslanja na jednu osobinu: ako neki deo **nije** ispravan, nije ispravan ni kad se produži udesno. Kod nenegativnih brojeva je to očigledno, jer zbir dodavanjem ne opada.

Zato početak koji je jednom odbačen ostaje odbačen za svaki sledeći desni kraj. Pre upotrebe prozora vredi naglas izgovoriti to obrazloženje. Ako u nizu ima negativnih brojeva, ono ne važi: dodavanjem elementa zbir može i da padne. Tada se koriste zbirovi od početka, kao na stranici [traženje dopune](pojam:trazenje-dopune).

Nekad ne važi ni produžavanje ni skraćivanje. Uslov „svako prisutno slovo bar k puta“ se dodavanjem slova i kvari i popravlja: za k = 2 je `aa` ispravno, `aab` nije, a `aabb` opet jeste. Prozor tada ipak može da radi ako mu se **doda** monoton uslov, broj različitih slova, i proba svaka njegova vrednost. To je [prozor po broju vrsta](problem:0395#prozor) u zadatku Longest Substring with At Least K Repeating Characters.

Isti problem ponekad može da se reši na oba načina. Anagrami obrasca su delovi stalne dužine, ali i [prozor u kom nijedno slovo nije suvišno](problem:0438#bez_viska): kad on naraste do dužine obrasca, slova moraju da se poklope.

## Složenost

Petlja je unutar petlje, a ipak je vreme **O(n)**. Desni kraj napravi n koraka, a levi **ukupno** najviše n, jer nikad ne prelazi desni i ne vraća se. Dodatna memorija zavisi od toga šta se o prozoru pamti.

## Skok umesto koraka

Nekad se unapred zna gde levi kraj treba da stane. Kod podniske bez ponavljanja to je mesto iza ranijeg primerka istog znaka. Tada petlja `while` nestaje, a ostaje `left = left.max(...)`. Oba oblika se vide u zadatku [Longest Substring](problem:0003#prozor_skup): prozor sa skupom se skraćuje korak po korak, a [prozor sa mapom](problem:0003#mapa) skače.

Obrnut slučaj, najkraći deo koji ispunjava uslov, vidi se u zadatku [Minimum Window Substring](problem:0076#prozor): tu se levi kraj pomera dok prozor **jeste** ispravan. Isto je i u zadatku [Minimum Size Subarray Sum](problem:0209#prozor), gde je uslov zbir. Scena [Zadatak](problem:0209#zadatak) tamo slikom pokazuje zašto kraj nikad ne ide unazad.

## Prozor koji se ne skuplja

Kad se traži **samo dužina** najdužeg dela, prozor ne mora posle svakog koraka da bude ispravan. Kraći od već nađenog ničemu ne služi, pa umesto petlje `while` stoji `if`: uđe jedan element, a izađe najviše jedan. Prozor tako raste dok je ispravan, a inače se samo pomera, iste dužine.

```rust
fn longest_within(numbers: &[u32], limit: u32) -> usize {
    let (mut left, mut sum) = (0, 0);
    for &x in numbers {
        sum += x;
        if sum > limit {
            sum -= numbers[left];
            left += 1;
        }
    }
    // dužina nikad nije opala, pa je poslednja i najveća
    numbers.len() - left
}

assert_eq!(longest_within(&[2, 1, 5, 1, 3, 2], 7), 3);
assert_eq!(longest_within(&[1, 1, 1, 9, 9], 3), 3); // na kraju je u prozoru 1 9 9
```

Drugi primer pokazuje i cenu: na kraju prozor nije ispravan, tačna je samo njegova dužina. Zauzvrat nema unutrašnje petlje nepoznate dužine, što procesoru mnogo znači. Koliko, izmereno je u zadatku [At Most K Distinct Characters](problem:0340#stalni_prozor).

Isti razlog dozvoljava da i podatak **o prozoru** zastari. U zadatku [Character Replacement](problem:0424#stalni_prozor) dozvoljena dužina zavisi od najčešćeg slova. Umesto da se ono posle svakog izlaska traži ponovo, pamti se najveći broj ikad viđen: manji bi tražio samo kraći prozor, a kraći ne treba.

## Kad se podaci ne čuvaju

Levi kraj ponovo čita brojeve koje je desni davno prošao. Ako brojevi stižu jedan po jedan i ne mogu svi da se upamte, prozor u tom obliku ne radi. Kad je uslov „najviše k izuzetaka“, dovoljno je pamtiti samo **mesta** poslednjih k + 1 izuzetaka: dobar deo počinje odmah iza najstarijeg od njih.

```rust
use std::collections::VecDeque;

/// Najduži deo sa najviše k nula, iz toka koji se čita samo jednom.
fn longest_with_zeros(stream: impl Iterator<Item = i32>, k: usize) -> usize {
    let (mut zeros, mut best) = (VecDeque::new(), 0);
    let mut before = 0; // koliko brojeva stoji ispred dobrog dela
    for (place, x) in (1..).zip(stream) {
        if x == 0 {
            zeros.push_back(place);
            if zeros.len() > k {
                before = zeros.pop_front().unwrap();
            }
        }
        best = best.max(place - before);
    }
    best
}

let numbers = [1, 0, 1, 1, 0, 1];
assert_eq!(longest_with_zeros(numbers.into_iter(), 0), 2);
assert_eq!(longest_with_zeros(numbers.into_iter(), 1), 4);
assert_eq!(longest_with_zeros(numbers.into_iter(), 2), 6);
```

Memorija zavisi od k, a ne od dužine toka. Za k = 1 su to samo dva broja, i mogu da se vode i kao [dva brojača](problem:0487#dva_brojaca). Za k = 0 ostaje [jedan brojač](problem:0485#brojac), i prozor uopšte nije potreban.

## Na šta paziti

- **Dužina prozora** je `right + 1 - left`, a ne `right - left`.
- **Kada se beleži rezultat.** Za najduži deo posle skraćivanja, a za najkraći tokom skraćivanja, dok je prozor još ispravan.
- **Podniz nije prozor.** Ako elementi smeju da se preskaču, ova tehnika ne pomaže.

Prozor može da bude i skup bez redosleda: u zadatku [Contains Duplicate II](problem:0219#prozor) se pre svakog novog broja izbaci onaj koji je postao predaleko, pa „nalazi se u skupu“ samo po sebi znači „dovoljno je blizu“.

Kad je prozor stalne širine, a slova ima malo različitih, ceo njegov sadržaj može da bude jedan broj koji se pomera zajedno sa prozorom: [Pakovanje u bite](pojam:pakovanje-u-bite), na delu u zadatku [Repeated DNA Sequences](problem:0187#sortiranje).

Prozor stalne širine ne mora ni da se pomera korak po korak. U zadatku [UTF-8 Validation](problem:0393#pravilo) svako mesto gleda samo tri bajta pre sebe, ništa se ne prenosi iz prethodnog prozora, pa procesor obrađuje više mesta odjednom.

Prozor sme da ide i ukrug, a članovi da imaju težine po mestu. U zadatku [Rotate Function](problem:0396#razlika) se pri pomeranju za jedno mesto sve težine promene za jedan, pa se ponderisani zbir popravi za običan zbir prozora, bez novog sabiranja.

Element prozora ne mora da bude jedno slovo. U zadatku [Substring with Concatenation](problem:0030#prozor) prozor se pomera za celu reč, posebno za svaki ostatak.
