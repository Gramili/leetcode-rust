---
title: Dutch national flag
serbian: Holandska zastava
summary: Deli niz na manje, jednake i veće u jednom prolazu, sa tri pokazivača i bez dodatne memorije.
related: dva-pokazivaca, izmena-u-mestu, sortiranje, swap-i-reverse, prebrojavanje, izbor-k-tog-elementa, citanje-i-pisanje, stabilna-podela
---
## Čemu služi

Elemente treba podeliti u tri grupe, u istom nizu: prvo svi iz prve, pa iz druge, pa iz treće. Unutar grupe redosled nije bitan. Edsger Dajkstra je zadatak opisao preko tri pruge holandske zastave, i po tome je tehnika dobila ime.

Dve su tipične prilike: elementi koji imaju samo tri vrste, kao u zadatku [Sort Colors](problem:0075#zastava), i podela na **manje, jednake i veće** od izabranog broja, koja je srce brzog sortiranja.

## Četiri dela

Tri pokazivača dele niz na četiri dela. Srednji, nepregledani, se stalno smanjuje:

```niz
delovi | 0 0 1:low 1 (?):mid ? ? 2:high 2
```

- `[0, low)` su nule;
- `[low, mid)` su jedinice;
- `[mid, high)` još nije pregledano;
- `[high, n)` su dvojke.

Gleda se `nums[mid]`. Nula se zamenjuje sa mestom `low`, dvojka sa poslednjim nepregledanim, a jedinica ostaje.

```rust
fn split_three(nums: &mut [i32], pivot: i32) -> (usize, usize) {
    let (mut low, mut mid, mut high) = (0, 0, nums.len());
    while mid < high {
        if nums[mid] < pivot {
            nums.swap(low, mid);
            low += 1;
            mid += 1;
        } else if nums[mid] == pivot {
            mid += 1;
        } else {
            high -= 1;
            nums.swap(mid, high); // mid ostaje!
        }
    }
    (low, high) // jednaki su na mestima low..high
}

let mut nums = [5, 1, 9, 5, 3, 7, 5];
let (low, high) = split_three(&mut nums, 5);
assert!(nums[..low].iter().all(|&x| x < 5));
assert_eq!(nums[low..high], [5, 5, 5]);
assert!(nums[high..].iter().all(|&x| x > 5));
```

## Zašto mid nekad stoji

Posle zamene na mestu `mid` stoji drugi broj. Važno je odakle je stigao:

```niz
nula, pre zamene    | 0 [1]:low 1 (0):mid ? ?
nula, posle         | 0 {0} 1:low [1] ?:mid ?
dvojka, pre zamene  | 0 1 (2):mid ? [0] 2:high
dvojka, posle       | 0 1 [0]:mid ? {2}:high 2
```

- Sa mesta `low` stiže **već pregledan** broj, i on je sigurno jedinica (ili isti taj element). Sme se dalje.
- Sa desnog kraja stiže **nepregledan** broj. Može da bude bilo šta, pa `mid` mora da ostane i da ga pogleda.

Ko uvek pomeri `mid`, dobije kod koji radi na mnogo primera, a na nekima ostavi nulu ili dvojku u sredini:

```rust
fn wrong(nums: &mut [i32]) {
    let (mut low, mut mid, mut high) = (0, 0, nums.len());
    while mid < high {
        match nums[mid] {
            0 => {
                nums.swap(low, mid);
                low += 1;
            }
            2 => {
                high -= 1;
                nums.swap(mid, high);
            }
            _ => {}
        }
        mid += 1; // greška: i posle dvojke
    }
}

let mut nums = [1, 2, 0];
wrong(&mut nums);
assert_eq!(nums, [1, 0, 2]); // nula je ostala iza jedinice
```

## Zašto je tačno

Tvrdnja o četiri dela važi na početku, jer su tri dela prazna. Svaka grana je održava i smanji nepregledani deo za tačno jedan. Posle n koraka on je prazan, pa su ostala samo tri uređena dela.

## U brzom sortiranju

Obična podela na dva dela ima slabost: kad ima mnogo jednakih brojeva, jedan deo ispadne skoro ceo niz, i vreme sklizne u O(n²). Sa podelom na tri se svi jednaki odjednom smeste na konačno mesto, i dalje se uređuju samo manji i veći. Isto važi i za [izbor k-tog elementa](pojam:izbor-k-tog-elementa).

## Drugim redom mesta

Postupak ne mora da ide po mestima 0, 1, 2, …. Dovoljno je da se zna koje je mesto k-to po redu. U zadatku [Wiggle Sort II](problem:0324#medijana) se niz deli na veće, jednake i manje od medijane, ali redom 1, 3, 5, …, pa 0, 2, 4, …. Jednaki tako završe na mestima koja nisu susedna. U kodu se menja samo prevođenje mesta, a tri pokazivača rade isto.

## Složenost

O(n) vremena, tačno n koraka, i O(1) memorije.

## Kad ne koristiti

- **Goli brojevi iz malog skupa.** [Prebrojavanje](pojam:prebrojavanje) je jednostavnije, a u zadatku [Sort Colors](problem:0075#brojanje) i nekoliko puta brže, jer nema odluka koje procesor ne može da pogodi.
- **Redosled unutar grupe mora da ostane.** Zamena sa desnim krajem ga kvari. Tada je pravi izbor `sort_by_key`, koje čuva redosled jednakih.
- **Više od tri grupe.** Za četiri i više bolje je prebrojavanje ili obično [sortiranje](pojam:sortiranje).

## Na šta paziti

- `high` je mesto **iza** poslednjeg nepregledanog. Uslov petlje je zato `mid < high`, a smanjuje se pre zamene.
- Ako je `high` zamišljen kao poslednje nepregledano mesto, sa tipom `usize` ume da padne ispod nule na nizu od jednog elementa.
