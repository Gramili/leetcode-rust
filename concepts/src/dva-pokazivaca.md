---
title: Two pointers
serbian: Dva pokazivača
summary: Dva indeksa se kreću kroz niz po pravilu koje svaki put bezbedno odbaci deo mogućnosti.
related: podniz, sortiranje, niz, gruba-sila, klizni-prozor, pohlepni-izbor, preskakanje-duplikata, spori-i-brzi-pokazivac, spajanje-sortiranih-nizova, citanje-i-pisanje, prefiksni-maksimumi, holandska-zastava, stepenicasta-pretraga
---
## Ideja

Umesto da se isprobaju svi parovi, dva indeksa se pomeraju kroz niz. Posle svakog poređenja se tačno zna koji od njih treba pomeriti, i zašto mogućnosti koje se time preskaču nisu važne. Tako se od O(n²) parova stiže do najviše n koraka.

Reč „pokazivač“ je ovde samo uobičajen naziv. U kodu su to dva obična indeksa.

## Sa krajeva ka sredini

Zadatak: u **sortiranom** nizu nađi dva broja čiji je zbir 22. Levi pokazivač kreće od najmanjeg, desni od najvećeg.

```niz
2 + 15 = 17, premalo | [2]:L 3 7 8 11 (15):R
3 + 15 = 18, premalo | ~2 [3]:L 7 8 11 (15):R
7 + 15 = 22, pogodak | ~2 ~3 {7}:L 8 11 {15}:R
```

```rust
use std::cmp::Ordering;

/// `numbers` mora da bude sortiran rastuće.
fn find_pair(numbers: &[i32], target: i32) -> Option<(usize, usize)> {
    let (mut l, mut r) = (0, numbers.len().checked_sub(1)?);
    while l < r {
        match (numbers[l] + numbers[r]).cmp(&target) {
            Ordering::Less => l += 1,
            Ordering::Greater => r -= 1,
            Ordering::Equal => return Some((l, r)),
        }
    }
    None
}

let numbers = [2, 3, 7, 8, 11, 15];
assert_eq!(find_pair(&numbers, 22), Some((2, 5)));
assert_eq!(find_pair(&numbers, 100), None);
assert_eq!(find_pair(&[], 1), None);
```

## Zašto se rešenje ne preskoči

Ovo je najvažniji deo, jer bez njega tehnika deluje kao trik.

Recimo da je zbir premali. Desni broj je najveći koji je još u igri. Levi broj je dakle već uparen sa najvećim mogućim, i opet je premalo. Ni sa jednim drugim ne može da dostigne cilj, pa sme da se odbaci. Kad je zbir prevelik, isto važi za desni broj.

Svaki korak odbacuje jedan broj, a sa njim i **sve** njegove preostale parove. Pre nego što upotrebiš dva pokazivača, proveri da li možeš da izgovoriš ovakvo obrazloženje. Ako ne možeš, tehnika verovatno ne važi za taj zadatak.

## Prebroj celu grupu odjednom

Kad se traži **koliko** parova ima zbir ispod granice, isti prolaz ne mora da posećuje svaki par. Ako je zbir levog i desnog dovoljno mali, levom odgovaraju i svi između njih, jer su manji od desnog. Dodaje se `r - l`, a ne 1:

```niz
2 + 15 = 17, previše | [2]:L 3 7 8 11 (15):R
2 + 11 = 13 < 14, dodaj 4 | [2]:L {3} {7} {8} {11}:R ~15
3 + 11 = 14, nije manje | ~2 [3]:L 7 8 (11):R ~15
3 + 8 = 11 < 14, dodaj 2 | ~2 [3]:L {7} {8}:R ~11 ~15
```

```rust
/// Broj parova sa zbirom strogo manjim od `limit`; niz je sortiran.
fn pairs_below(numbers: &[i32], limit: i32) -> usize {
    let (mut l, mut r, mut count) = (0, numbers.len().saturating_sub(1), 0);
    while l < r {
        if numbers[l] + numbers[r] < limit {
            count += r - l;
            l += 1;
        } else {
            r -= 1;
        }
    }
    count
}

assert_eq!(pairs_below(&[2, 3, 7, 8, 11, 15], 14), 6);
assert_eq!(pairs_below(&[2, 3, 7, 8, 11, 15], 100), 15); // svi parovi
assert_eq!(pairs_below(&[], 14), 0);
```

Broj koraka je i dalje najviše n, i kad parova ima mnogo više. Sa još jednim brojem to je zadatak [3Sum Smaller](problem:0259#dva_pokazivaca). Tamo se vidi i sledeći korak: kad se vrednosti često ponavljaju, pokazivači se kreću po [grupama jednakih](problem:0259#grupe).

## Oba u istom smeru

Druga varijanta: jedan pokazivač čita, a drugi pamti dokle je rezultat složen. To je [čitanje i pisanje](pojam:citanje-i-pisanje). Služi za izmenu niza bez dodatne memorije. Uklanjanje duplikata iz sortiranog niza, [zadatak 26](problem:0026#citanje_i_pisanje):

```rust
/// Vraća broj različitih; oni su posle poziva na početku niza.
fn dedup(numbers: &mut [i32]) -> usize {
    if numbers.is_empty() {
        return 0;
    }
    let mut write = 1;
    for read in 1..numbers.len() {
        if numbers[read] != numbers[write - 1] {
            numbers[write] = numbers[read];
            write += 1;
        }
    }
    write
}

let mut numbers = [1, 1, 2, 2, 2, 5];
let count = dedup(&mut numbers);
assert_eq!(&numbers[..count], [1, 2, 5]);
```

Pokazivač za pisanje nikad ne pretekne onaj za čitanje, pa se ne može prepisati nešto što još nije pročitano.

Iz iste porodice je i [klizni prozor](pojam:klizni-prozor), u kom dva pokazivača drže početak i kraj neprekidnog dela niza.

## Složenost

Pokazivači se kreću samo u jednom smeru, pa zajedno naprave najviše n koraka: vreme je O(n), a memorija O(1). Ako niz prvo mora da se sortira, ukupno vreme je O(n log n).

## Na šta paziti

- Traženje zbira sa krajeva traži **sortiran** niz. Nad nesortiranim tiho daje pogrešan odgovor. Niz ipak ne mora uvek da bude sortiran: u zadatku [Container With Most Water](problem:0011#dva_pokazivaca) se odbacuje niža linija, jer sa bilo kojom drugom čini uži par, a voda ne može da bude viša od nje. U zadatku [Trapping Rain Water](problem:0042#dva_pokazivaca) se pomera strana sa nižim stubom, jer je njena ivica već konačna. U zadatku [Sort Transformed Array](problem:0360#dva_pokazivaca) su na krajevima najveće ili najmanje vrednosti parabole, pa svaki korak popuni jedno mesto odgovora.
- Uslov je `l < r`, a ne `l <= r`, kad se traže dva različita elementa.
- Kod praznog niza `len() - 1` ne sme da se izračuna, jer je `usize` bez znaka. Pomažu `checked_sub` ili `saturating_sub`.

Primer primene, korak po korak: [Two Sum](problem:0001#dva_pokazivaca).

Pokazivači mogu da idu i kroz dva različita teksta. U zadatku [Is Subsequence](problem:0392#dva_pokazivaca) jedan čeka na slovu koje se traži, a drugi ide kroz duži tekst.

Sa još jednim brojem, koji bira spoljna petlja, isti postupak rešava [3Sum](problem:0015#dva_pokazivaca), a sa još dva [4Sum](problem:0018#dva_pokazivaca). Kad se traži najbliži, a ne tačan zbir, vidi [3Sum Closest](problem:0016#dva_pokazivaca). Ponovljena rešenja se izbegavaju [preskakanjem duplikata](pojam:preskakanje-duplikata).
