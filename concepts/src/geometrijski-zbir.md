---
title: Geometric series
serbian: Geometrijski zbir
summary: Zbir brojeva od kojih je svaki isti broj puta veći od prethodnog, 1 + k + k² + …, ima formulu, a po veličini ga određuje samo najveći član.
related: gausov-zbir, matematika, udvostrucavanje, brzo-stepenovanje, saturating-mul, checked-mul, pretraga-po-odgovoru, njutnova-metoda, binarni-zapis
---
## Ideja

U [aritmetičkom zbiru](pojam:gausov-zbir) se svaki član od prethodnog razlikuje za isti **sabirak**. Ovde se razlikuje za isti **činilac**: 1, 3, 9, 27. Zbir se i ovde dobija bez sabiranja svih članova.

Pomnoži ceo zbir sa 3. Svaki član postane sledeći, pa su dva reda skoro ista:

```niz
S       | {1} 3 9 27 _
3 · S   | _ 3 9 27 [81]
```

Kad se prvi red oduzme od drugog, sve u sredini nestane. Ostane 3 · S − S = 81 − 1, dakle S = 80 / 2 = 40. Uopšte, za k veće od 1 i najveći stepen m:

**1 + k + k² + … + kᵐ = (kᵐ⁺¹ − 1) / (k − 1)**

```rust
fn series(k: u64, power: u32) -> u64 {
    (k.pow(power + 1) - 1) / (k - 1)
}

assert_eq!(series(3, 3), 1 + 3 + 9 + 27);
assert_eq!(series(2, 9), 1_023);
assert_eq!(series(10, 4), 11_111);
```

Za k = 1 se deli nulom, pa taj slučaj ide posebno: zbir je tada m + 1.

## Broj od samih jedinica

U osnovi k cifre vrede 1, k, k² i tako dalje. Zapis `1111` zato znači baš 1 + k + k² + k³. U osnovi 10 je to 1.111, a u osnovi 2 je 15. Zbir i zapis od samih jedinica su ista stvar.

Odatle i drugi način računanja, bez stepena i bez deljenja. Dopisati jedinicu na kraj zapisa znači pomnožiti sa k i dodati 1:

```rust
fn all_ones(k: u64, digits: u32) -> u64 {
    (0..digits).fold(0, |sum, _| sum * k + 1)
}

assert_eq!(all_ones(10, 4), 1_111);
assert_eq!(all_ones(2, 4), 0b1111);
assert_eq!(all_ones(8, 5), 4_681);
```

Ovaj oblik radi i za k = 1, a najveći broj koji se usput pojavi je sam rezultat. Kod formule je međurezultat kᵐ⁺¹ oko k puta veći, pa se prelije ranije.

## Najveći član odlučuje

Svi članovi pre najvećeg zajedno su manji od njega, čim je k bar 2. Kod stepena dvojke im fali tačno 1:

```rust
let before: u64 = (0..10).map(|i| 1_u64 << i).sum();
assert_eq!(before, (1 << 10) - 1);
```

Zato je zbir uvek između kᵐ i 2 · kᵐ. Ovo se u računanju složenosti koristi stalno:

- **Niz koji raste sam.** `Vec` kad se napuni zauzme duplo veći prostor i sve prekopira. Kopiranja su 1 + 2 + 4 + … do n, dakle ukupno manje od 2n. Dodavanje je zato u proseku O(1).
- **Krugovi koji rastu.** Kad je svaki krug 1,5 puta duži od prethodnog, svi zajedno koštaju kao tri poslednja. Primer je [Magical String](problem:0481#sirenje).
- **Polovljenje.** n + n / 2 + n / 4 + … nikad ne pređe 2n. Na tome počiva prosečna brzina [izbora k-tog elementa](pojam:izbor-k-tog-elementa).
- **Stablo.** Puno binarno stablo u poslednjem nivou ima jedan čvor više nego u svim ostalim zajedno.

```rust
let mut total = 0;
let mut size = 1_000_000_u64;
while size > 0 {
    total += size;
    size /= 2;
}
assert!(total < 2_000_000);
```

## Kad članovi opadaju

Ako je činilac q između 0 i 1, i beskonačan zbir je konačan: 1 + q + q² + … = 1 / (1 − q). Za q = 1/2 je to 2, a za q = 2/3 je 3. Iz ovog oblika dolaze i brojevi u spisku iznad.

## Obrnuto pitanje: koje k daje zadati zbir

Neka je n = 1 + k + … + kᵐ, a k se ne zna. Zbir raste sa k, pa može [polovljenje](pojam:pretraga-po-odgovoru). Ali može i odmah, jer važi

**kᵐ < n < (k + 1)ᵐ** za m od 2 naviše.

Leva strana je očigledna: zbir sadrži i kᵐ, i još nešto. Desna sledi iz razvijanja (k + 1)ᵐ, gde se pojavi svaki stepen od 1 do kᵐ bar jednom, a srednji i više puta. Zato je m-ti koren iz n između k i k + 1, i k je njegov ceo deo. Kandidat je samo jedan:

```rust
let n = 4_681_u64;
let k = (n as f64).powf(1.0 / 4.0) as u64; // koren je oko 8,27
assert_eq!(k, 8);
assert_eq!((0..5).fold(0, |sum, _| sum * k + 1), n);
```

Na tome počiva zadatak [Smallest Good Base](problem:0483#koren).

## Zamka: prelivanje

Zbir raste brzo, pa granica tipa stigne posle malo članova. U `u64` staje 64 jedinice u osnovi 2, a samo 20 u osnovi 10. Kad se osnova tek traži, i probni brojevi mogu da budu preveliki. Tada je zgodno da račun stane na najvećoj vrednosti, umesto da se prelije:

```rust
fn capped(k: u64, digits: u32) -> u64 {
    (0..digits).fold(0, |sum: u64, _| {
        sum.saturating_mul(k).saturating_add(1)
    })
}

assert_eq!(capped(2, 64), u64::MAX);
assert_eq!(capped(10, 20), 11_111_111_111_111_111_111);
assert_eq!(capped(10, 21), u64::MAX); // prevelik, ali poređenje radi
```

Poređenje „veće od n“ je tada i dalje tačno, dok god je n manje od granice. Kad treba razlikovati prelivanje od pravog broja, koristi se [checked_mul](pojam:checked-mul).

## Kada ne pomaže

- **Činilac nije stalan.** 1, 2, 6, 24 nije ovakav niz: činilac raste, pa formula ne važi.
- **Decimalni račun blizu k = 1.** I brojilac i imenilac su skoro nula, pa se izgubi mnogo tačnih cifara. Tada je sabiranje član po član pouzdanije.
- **Zbir po modulu.** Deljenje sa k − 1 tada ne sme da se izvede obično. Vidi [modularnu aritmetiku](pojam:modularna-aritmetika).
