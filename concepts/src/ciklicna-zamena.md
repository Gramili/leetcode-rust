---
title: Cyclic sort
serbian: Ciklična zamena
summary: Kad broj sam kaže gde mu je mesto, niz se uređuje zamenama, bez poređenja i bez dodatne memorije.
related: mem-swap, oznaka-u-znaku, direktno-adresiranje, izmena-u-mestu, sortiranje, permutacije, niz
---
## Ideja

Niz ima n mesta, a u njemu su brojevi od 1 do n. Tada se ne mora porediti broj sa brojem da bi se znalo gde koji ide: broj v pripada na mesto v − 1. Dovoljno je svaki odneti tamo.

Kad se broj odnese na svoje mesto, tamo već neko stoji. Zato se njih dvoje zamene, pa se isto pitanje postavi za broj koji je upravo stigao.

```niz
3 ide na mesto 2   | [3]:0 1:1 (4):2 2:3
4 ide na mesto 3   | [4]:0 1:1 {3}:2 (2):3
2 ide na mesto 1   | [2]:0 (1):1 {3}:2 {4}:3
1 je na svom mestu | {1}:0 {2}:1 {3}:2 {4}:3
```

```rust
/// Brojevi moraju da budu tačno 1, 2, ..., n, bilo kojim redom.
fn to_own_places(numbers: &mut [usize]) {
    for i in 0..numbers.len() {
        while numbers[i] != i + 1 {
            let home = numbers[i] - 1;
            numbers.swap(i, home);
        }
    }
}

let mut numbers = [3, 1, 4, 2];
to_own_places(&mut numbers);
assert_eq!(numbers, [1, 2, 3, 4]);
```

Naziv dolazi otuda što zamene prate krug: 3 istisne 4, 4 istisne 2, 2 istisne 1, a 1 se vrati tamo odakle se krenulo. Svaki raspored se sastoji od jednog ili više takvih krugova.

## Zašto je O(n), iako ima petlju u petlji

Svaka zamena dovede bar jedan broj na **konačno** mesto, i odatle se on više ne pomera. Brojeva ima n, pa je i zamena najviše n, i to ukupno za sve krugove spoljne petlje. Unutrašnja petlja može za jedno `i` da napravi mnogo zamena, ali onda za ostala nema šta da radi.

Obično [sortiranje](pojam:sortiranje) ne može ispod O(n log n) zato što koristi samo poređenja. Ovde se koristi nešto više: vrednost je ujedno i adresa. To je ista ideja kao kod [direktnog adresiranja](pojam:direktno-adresiranje), samo bez posebne tabele.

## Kad u nizu ima i drugih brojeva

Zadaci retko daju tačno brojeve od 1 do n. Obično ima ponovljenih i onih van opsega. Tada petlji trebaju još dva uslova:

- broj van opsega nema svoje mesto, i ostavlja se gde jeste;
- ako na mestu broja već stoji isti takav, zamena ništa ne menja, i mora da se stane.

```rust
/// Vraća brojeve od 1 do n kojih u nizu nema.
fn missing(mut numbers: Vec<i32>) -> Vec<i32> {
    let n = numbers.len();
    for i in 0..n {
        while numbers[i] >= 1 && numbers[i] as usize <= n {
            let home = numbers[i] as usize - 1;
            if numbers[home] == numbers[i] {
                break;
            }
            numbers.swap(i, home);
        }
    }
    (1..=n as i32)
        .filter(|&v| numbers[v as usize - 1] != v)
        .collect()
}

assert_eq!(missing(vec![4, 3, 2, 7, 8, 2, 3, 1]), [5, 6]);
assert_eq!(missing(vec![-5, 1, 99]), [2, 3]);
assert_eq!(missing(vec![2, 2]), [1]);
```

Drugi uslov je najčešće mesto greške. Bez njega se dva ista broja menjaju međusobno bez kraja, a program ne javlja ništa, nego samo stoji.

Korak po korak se ovo vidi u zadatku [First Missing Positive](problem:0041#svoje_mesto).

## Šta se sve može pročitati iz uređenog niza

Posle prolaza je na mestu i ili broj i + 1, ili nešto pogrešno. Svako pogrešno mesto govori dve stvari:

- broj i + 1 **nedostaje**;
- broj koji tu stoji je **višak**: ponovljen ili van opsega.

Zato isti postupak rešava celu porodicu zadataka: koji broj nedostaje, koji se ponavlja, koji su svi takvi, ili koji je najmanji pozitivan kog nema. Višak se čita u zadatku [Find All Duplicates in an Array](problem:0442#svoje_mesto), a ono što nedostaje u zadatku [Find All Numbers Disappeared in an Array](problem:0448#svoje_mesto).

## Kad mesto zavisi od položaja

Ista zamisao radi i kad vrednost ne govori ništa, ali se iz **položaja** zna kuda element ide. Kod pomeranja za k ukrug, sa mesta i ide se na (i + k) mod n. Broj se drži u ruci, spusti na svoje mesto, a u ruku ide onaj koji je tu stajao:

```rust
fn rotate(numbers: &mut [i32], k: usize) {
    let n = numbers.len();
    let (mut start, mut placed) = (0, 0);
    while placed < n {
        let (mut hand, mut at) = (numbers[start], start);
        loop {
            at = (at + k) % n;
            std::mem::swap(&mut hand, &mut numbers[at]);
            placed += 1;
            if at == start {
                break;
            }
        }
        start += 1; // krug je zatvoren, a možda ih ima još
    }
}

let mut numbers = [1, 2, 3, 4, 5, 6];
rotate(&mut numbers, 2);
assert_eq!(numbers, [5, 6, 1, 2, 3, 4]);
```

Ovde iz vrednosti ne može da se pročita da li je na svom mestu, pa se smešteni broje. Krugova ima koliko je [najveći zajednički delilac](pojam:najveci-zajednicki-delilac) za n i k. Vidi [Rotate Array](problem:0189#krugovi).

## Poređenje sa oznakom u znaku

[Oznaka u znaku broja](pojam:oznaka-u-znaku) rešava iste zadatke bez premeštanja. Razlika je u ovome:

| | Ciklična zamena | Oznaka u znaku |
|---|---|---|
| Šta menja | raspored | znak |
| Negativni brojevi u ulazu | ne smetaju | moraju prvo da se uklone |
| Brojevi bez znaka | radi | ne radi |
| Sledeći korak | čeka broj koji je upravo stigao | ne zavisi od prethodnog |

Poslednji red objašnjava zašto je zamena često sporija, iako je broj koraka sličan: procesor ne može da krene na sledeći broj dok prethodna zamena nije gotova.

## Na šta paziti

- **`while`, a ne `if`.** Broj koji stigne zamenom takođe mora da se obradi. Sa `if` bi ostao na pogrešnom mestu, a petlja se na njega ne bi vratila.
- **Granica pre pretvaranja.** Negativan `i32` pretvoren sa `as usize` postaje ogroman broj. Provera `>= 1` mora da bude prva.
- **Menja ulaz.** Ako je raspored važan, potrebna je kopija, a time se gubi glavna prednost.
- **Brojevi od 0 do n − 1** idu na mesto v, bez oduzimanja, kao u zadatku [Missing Number](problem:0268#svoje_mesto). Pomešana dva dogovora daju grešku za jedan.
