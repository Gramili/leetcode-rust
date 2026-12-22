---
title: Branchless search
serbian: Pretraga bez grananja
summary: Binarna pretraga u kojoj ishod poređenja ne bira put kroz kod, nego samo broj koji se sabira.
related: binarna-pretraga, binary-search, partition-point, interpolaciona-pretraga, brzo-stepenovanje
---
## Problem koji rešava

Procesor radi na više naredbi odjednom. Kad naiđe na uslov, ne čeka da se on izračuna, nego **pogodi** ishod i nastavi. Ako je pogodio, ništa nije izgubljeno. Ako nije, urađeno se baca i počinje se ispočetka, što košta petnaestak taktova.

Većina uslova u programu je predvidiva. Petlja od hiljadu krugova se 999 puta nastavi i jednom stane. Ali u [binarnoj pretrazi](pojam:binarna-pretraga) je pitanje „levo ili desno“ namerno takvo da su oba ishoda jednako verovatna. Upravo zato se svakim korakom odbaci polovina, i upravo zato procesor greši otprilike svaki drugi put.

## Ideja

Ishod poređenja se pretvori u broj, 0 ili 1, i njime se računa:

```rust
fn lower_bound(nums: &[i32], target: i32) -> usize {
    if nums.is_empty() {
        return 0;
    }
    let (mut start, mut size) = (0, nums.len());
    while size > 1 {
        let half = size / 2;
        // Uslov vredi 0 ili 1, pa se dodaje nula ili cela polovina.
        start += usize::from(nums[start + half - 1] < target) * half;
        size -= half;
    }
    start + usize::from(nums[start] < target)
}

let nums = [2, 3, 7, 8, 11, 15];
assert_eq!(lower_bound(&nums, 8), 3);
assert_eq!(lower_bound(&nums, 9), 4);
assert_eq!(lower_bound(&nums, 99), 6);
assert_eq!(lower_bound(&[], 5), 0);
```

Jedini uslov koji je ostao je onaj u `while`, a on zavisi samo od dužine, pa je predvidiv.

```niz
traži se 9 | [2] [3] (7) 8 11 15
7 < 9, preskoči 3 | ~2 ~3 ~7 (8) 11 15
8 < 9, preskoči 1 | ~2 ~3 ~7 ~8 (11) 15
11 nije manje | ~2 ~3 ~7 ~8 {11} ~15
```

## Zašto je tačno

U svakom krugu važi ista rečenica: sve pre `start` je manje od traženog, a odgovor je između `start` i `start + size`, uključujući oba kraja.

Ako je poslednji broj prve polovine manji od traženog, manji su i svi pre njega, pa sme da se preskoči cela polovina. Ako nije, odgovor je najkasnije na njegovom mestu, pa je skraćivanje sa desne strane bezbedno.

Za neparnu dužinu se uvek zadrži veći deo. U jednom od dva ishoda je to jedno mesto više nego što mora, ali zato nova dužina ne zavisi od ishoda. Bez toga bi se uslov vratio na mala vrata.

## Cena

Ovakva pretraga **ne staje ranije**. I kad odmah naiđe na traženi broj, ide do kraja. To je manji gubitak nego što izgleda: polovina svih brojeva se i u običnoj pretrazi nalazi tek u poslednjem krugu, pa rano zaustavljanje u proseku uštedi oko jedan krug.

Druga cena je manje vidljiva. Kad procesor pogađa, on unapred i **čita** iz memorije sa strane na koju misli da će ići. Kod bez grananja mora da sačeka jedno čitanje da bi znao koje je sledeće. Dok je niz u kešu, to je nevažno. Na nizu koji je mnogo veći od keša, gde jedno čitanje traje kao stotinak običnih naredbi, pretraga sa grananjem ume da bude brža.

## Da li je zaista bez grananja

U Rustu se to ne može narediti, samo predložiti. Prevodilac od `if` sme da napravi kod bez grananja, a od množenja sa 0 ili 1 kod sa grananjem. Ishod zavisi od verzije i od okoline u kojoj se funkcija koristi.

Zato važi pravilo: **izmeri**. I to sa drugačijim pitanjem u svakom pozivu. Ako se hiljadu puta traži isti broj u istom nizu, procesor nauči ceo niz ishoda napamet, i razlika nestane. U zadatku [Search Insert Position](problem:0035#bez_grananja) je baš tako mereno.

Standardna biblioteka ima i funkciju `std::hint::select_unpredictable`, kojom se prevodiocu kaže da ishod nije predvidiv. I ona je savet, a ne naredba.

## U praksi

Ne mora da se piše ručno. Današnji [partition_point](pojam:partition-point) i [binary_search](pojam:binary-search) iznutra rade na isti način:

```rust
let nums = [2, 3, 7, 8, 11, 15];
assert_eq!(nums.partition_point(|&x| x < 9), 4);
```

Ručna verzija je korisna da se razume zašto je ta metoda brza, i kao obrazac za slučajeve koje biblioteka ne pokriva.

## Ista ideja drugde

- **Brojanje.** `count += usize::from(x > limit)` umesto `if`.
- **Čitanje i pisanje.** Broj se uvek upiše, a mesto upisa se pomeri za 0 ili 1. Vidi [Remove Duplicates](problem:0026#citanje_i_pisanje).
- **Veći od dva.** `a.max(b)` se prevodi u jednu naredbu, bez skoka.

## Kada ne pomaže

- **Ishod je predvidiv.** Ako se stalno traže brojevi blizu početka, procesor pogađa dobro, i obično grananje je jednako brzo ili brže.
- **Jedna strana ima mnogo posla.** Bez grananja se uvek plati posao obe strane. Isplati se samo kad je on sitan.
- **Vrlo kratak niz.** Za desetak brojeva je običan prolaz redom brži od svake binarne pretrage.
