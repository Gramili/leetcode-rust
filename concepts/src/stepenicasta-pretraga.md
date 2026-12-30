---
title: Staircase search
serbian: Stepeničasta pretraga
summary: U tabeli čiji redovi i kolone rastu, kreni iz gornjeg desnog ugla. Svako poređenje odbaci ceo red ili celu kolonu.
related: matrica, binarna-pretraga, dva-pokazivaca, partition-point, kretanje-po-mrezi, eliminacija-kandidata, pretraga-po-odgovoru
---
## Ideja

Tabela je uređena u dva pravca: svaki red raste sleva nadesno, a svaka kolona odozgo nadole. Traži se broj.

Polje u gornjem desnom uglu je posebno. Ono je **najveće u svom redu** i **najmanje u svojoj koloni**. Zato poređenje sa njim uvek nešto odluči:

- ako je veće od traženog, veće je i sve ispod njega, pa otpada cela kolona;
- ako je manje, manje je i sve levo od njega, pa otpada ceo red;
- ako je jednako, pretraga je gotova.

Posle odbacivanja ostaje manja tabela istog oblika, sa novim gornjim desnim uglom. Put kroz tabelu liči na stepenice koje silaze ulevo, i otuda ime.

## Primer

Traži se 14:

```niz
red 0 | 1 4 7 [11]
red 1 | 2 5 8 [12]
red 2 | 3 6 [9] (16)
red 3 | 10 13 {14} ~17
```

Redom: 11 je manje, dole. 12 je manje, dole. 16 je veće, levo. 9 je manje, dole. Na 14 je kraj. Pet poređenja za šesnaest polja.

```rust
fn search(table: &[Vec<i32>], target: i32) -> bool {
    // Koliko je kolona sleva još u igri.
    let mut width = table.first().map_or(0, Vec::len);
    for row in table {
        while width > 0 && row[width - 1] > target {
            width -= 1; // kolona otpada
        }
        if width > 0 && row[width - 1] == target {
            return true;
        }
        // red otpada: sledeći krug silazi za jedan
    }
    false
}

let table = [
    vec![1, 4, 7, 11],
    vec![2, 5, 8, 12],
    vec![3, 6, 9, 16],
    vec![10, 13, 14, 17],
];
assert!(search(&table, 14));
assert!(!search(&table, 15));
```

## Zašto je tačno

Stalno važi: ako broj postoji, nalazi se u delu koji nije odbačen. Na početku je to cela tabela. Svaki korak odbaci samo red ili kolonu za koje je upravo dokazano da ga nemaju. Kad ne ostane nijedna kolona ili nijedan red, broja nema.

## Zašto baš taj ugao

| Ugao | U redu je | U koloni je | Da li odlučuje |
|---|---|---|---|
| gornji levi | najmanji | najmanji | ne: traženi veći broj može i desno i dole |
| gornji desni | najveći | najmanji | da |
| donji levi | najmanji | najveći | da |
| donji desni | najveći | najveći | ne: manji broj može i levo i gore |

Potreban je ugao u kom se dva pravca **razilaze**. Donji levi je jednako dobar kao gornji desni, samo se ide u ogledalu.

## Cena

Svaki korak ukloni jedan red ili jednu kolonu, pa ih ima najviše m + n. Vreme je O(m + n), a memorija O(1).

Za tabelu u kojoj redovi i kolone samo rastu, bez drugih obećanja, to je za kvadratnu tabelu i najbolje moguće. Na sporednoj dijagonali može da stoji n brojeva koji jedan o drugom ne govore ništa, pa se svaki mora pogledati.

## Kad postoji nešto bolje

Ako uz to svaki red počinje većim brojem od kraja prethodnog, cela tabela je jedan uređen niz. Tada [binarna pretraga](pojam:binarna-pretraga) završi za O(log(m · n)). Zadatak [Search a 2D Matrix](problem:0074#stepenice) je takav, pa su stepenice tamo tačne, ali nisu najbrže.

Ako je jedna strana mnogo duža od druge, recimo 3 reda i milion kolona, binarna pretraga u svakom redu je brža: 3 · 20 koraka umesto milion.

Obe granice se vide u zadatku [Search a 2D Matrix II](problem:0240#stepenice), u kom se redovi zaista preklapaju. Na kvadratnoj tabeli stepenice su izabrane, a na izduženoj pobeđuje [binarna pretraga po kraćoj strani](problem:0240#binarna). Scena [Zadatak](problem:0240#zadatak) slikom pokazuje zašto gornji levi ugao ne pomaže.

## Ista ideja na drugim mestima

Red i kolona ne moraju stvarno da postoje. Kad se u uređenom nizu traži par sa zadatim zbirom, zbirovi svih parova čine baš ovakvu tabelu: rastu i po prvom i po drugom članu. [Dva pokazivača](pojam:dva-pokazivaca) sa krajeva niza su stepenice kroz nju.

```rust
fn pair_with_sum(nums: &[i32], target: i32) -> Option<(i32, i32)> {
    let (mut left, mut right) = (0, nums.len().checked_sub(1)?);
    while left < right {
        match (nums[left] + nums[right]).cmp(&target) {
            std::cmp::Ordering::Less => left += 1, // otpada red
            std::cmp::Ordering::Greater => right -= 1, // otpada kolona
            std::cmp::Ordering::Equal => return Some((nums[left], nums[right])),
        }
    }
    None
}

assert_eq!(pair_with_sum(&[1, 3, 4, 8, 11], 12), Some((1, 11)));
assert_eq!(pair_with_sum(&[1, 3, 4, 8, 11], 10), None);
```

Istim hodom se broji i koliko je polja manjih od zadatog broja: kad red otpada, svih `width` preostalih polja u njemu je manje. Na tom brojanju počiva [pretraga po odgovoru](pojam:pretraga-po-odgovoru) u zadatku [Kth Smallest Element in a Sorted Matrix](problem:0378#po_vrednosti).

## Zamke

- **Indeks kolone ispod nule.** Posle poslednje odbačene kolone indeks bi bio −1, a `usize` to ne može. Zato se pamti širina, a čita `width - 1`, i to tek pošto se proveri da širina nije nula.
- **Samo redovi su uređeni.** Ako kolone ne rastu, poređenje ne odbacuje kolonu, i postupak daje pogrešan odgovor bez ikakvog upozorenja.
- **Jednaki brojevi.** Ne smetaju kad se traži da li broj postoji. Kad se traži prvo pojavljivanje, treba paziti na koju se stranu ide pri jednakosti.
