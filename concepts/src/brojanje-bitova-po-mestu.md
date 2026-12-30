---
title: Counting bits by position
serbian: Brojanje bitova po mestu
summary: Za svako od 32 mesta se posebno broji koliko brojeva tu ima jedinicu; ostatak deljenja otkriva bitove traženog broja.
related: operacije-nad-bitovima, xor, prebrojavanje, pomeranje-bitova, konacni-automat, hamingovo-rastojanje, pakovanje-u-bite
---
## Čemu služi

Kad se svaki broj u nizu javlja tačno k puta, osim jednog, taj jedan može da se nađe bez tabele. Ne broje se brojevi, nego **jedinice na svakom mestu** u binarnom zapisu. Mesta ima 32, pa je i brojača 32, bez obzira na dužinu niza.

## Kako radi

Na jednom mestu, recimo bitu 2, svaki broj ima 0 ili 1. Saberu se ti bitovi za ceo niz. Brojevi koji se javljaju k puta donose 0 ili k jedinica, dakle višekratnik od k. Ostatak pri deljenju sa k je zato bit traženog broja na tom mestu.

```niz
nums 2 2 3 2, bit 0 | ~0 ~0 {1} ~0 -> 1:zbir
nums 2 2 3 2, bit 1 | (1) (1) (1) (1) -> 4:zbir
```

Bit 0: zbir 1, ostatak pri deljenju sa 3 je 1. Bit 1: zbir 4, ostatak 1. Traženi broj je `0b11 = 3`.

```rust
fn single(nums: &[i32], k: u32) -> i32 {
    let mut answer = 0_u32;
    for bit in 0..32 {
        let ones: u32 = nums.iter().map(|&x| (x as u32 >> bit) & 1).sum();
        answer |= (ones % k) << bit;
    }
    answer as i32
}

assert_eq!(single(&[2, 2, 3, 2], 3), 3);
assert_eq!(single(&[0, 1, 0, 1, 0, 1, 99], 3), 99);
assert_eq!(single(&[-4, 7, 7, 7], 3), -4);
assert_eq!(single(&[4, 1, 2, 1, 2], 2), 4); // za k = 2 isto što i XOR
```

Na delu: [Single Number II](problem:0137#bitovi).

## Zašto je tačno

Mesta su nezavisna: zbir jedinica na bitu 5 ne zavisi od bita 6. Za svako mesto posebno važi gornji račun, pa se traženi broj sastavi mesto po mesto. Ništa se ne pretpostavlja o vrednostima: rade i negativni brojevi, jer se gledaju samo bitovi.

## Negativni brojevi

Pretvaranje `x as u32` ne menja bitove, samo način čitanja. Bit 31 je kod `i32` znak. Ako ga traženi broj ima, on se upiše u `answer` kao i svaki drugi, a `answer as i32` ga na kraju čita opet kao znak. Pomeranje se radi nad `u32`, da bi `>>` uvek uvlačio nule; kod `i32` bi uvlačio kopije znaka, što ovde ne smeta zbog `& 1`, ali je lakše o tome ne misliti.

## Cena

Vreme je O(32 · n): niz se pročita 32 puta. Za 30.000 brojeva to je oko milion koraka, što je i dalje linearno, ali konstanta je velika. Isto se može uraditi u jednom prolazu, ako se za svako mesto umesto broja pamti samo ostatak, i to u dva bita, za sva mesta odjednom. To je [konačni automat](pojam:konacni-automat) sa tri stanja, prikazan u sceni [Dva bita](problem:0137#dva_bita).

## Kada ne pomaže

- **Ponavljanja nisu ista za sve.** Ako se neki broj javlja dvaput a drugi triput, ostaci se mešaju. Kad se zna koje bi vrednosti trebalo da budu tu, umesto ostatka može da se [uporedi broj jedinica](problem:0287#bitovi) sa očekivanim.
- **Traži se više brojeva.** Ostaci tada opisuju zbir njihovih bitova, a ne svaki posebno.
- **Za k = 2** je ovo samo sporiji [XOR](pojam:xor): ostatak pri deljenju sa 2 je neparnost, a nju XOR računa za sva mesta odjednom.

## Zamke

- **`1 << 31` kod `i32`** je negativan broj. Sa `u32` i pretvaranjem na kraju zabune nema.
- **Petlja do 31 umesto do 32** zaboravi znak, pa negativan rezultat izađe pozitivan.

## Brojanje bez petlje po mestima

Brojači za sva mesta mogu da stoje uspravno: jedan broj čuva cifru jedinica svih brojača, drugi cifru dvojki. Novi broj se tada dodaje sa nekoliko operacija, na svim mestima odjednom. U zadatku [Game of Life](problem:0289#red_bitova) su mesta kolone table, pa se živi susedi celog reda broje istovremeno.

Ista zamisao postoji i u blažem obliku: brojači ostaju obični brojevi, ali ih po četiri stane u jedan `u32`, svaki u svoj bajt. Sabiranjem `(x >> k) & 0x0101_0101` poveća se brojač za mesta k, k + 8, k + 16 i k + 24. Bajt staje do 255, pa se posle najviše 255 brojeva mora isprazniti. Izmereno je u sceni [Četiri mesta odjednom](problem:0477#cetiri_mesta).

## Zbir po svim parovima

Broj jedinica na jednom mestu ne služi samo ostatku. Ako od n brojeva njih j ima jedinicu, onda ih n − j ima nulu, a parova koji se tu razlikuju ima **j · (n − j)**. Zbir [Hamingovih rastojanja](pojam:hamingovo-rastojanje) svih parova se zato dobija bez ijednog para:

```rust
fn all_pairs(nums: &[u32]) -> u64 {
    let n = nums.len() as u64;
    (0..32)
        .map(|bit| nums.iter().filter(|&x| x >> bit & 1 == 1).count() as u64)
        .map(|ones| ones * (n - ones))
        .sum()
}

assert_eq!(all_pairs(&[4, 14, 2]), 2 + 2 + 2);
```

Dokaz je u zadatku [Total Hamming Distance](problem:0477#zadatak): isti zbir se prvo čita po parovima, a zatim po mestima.
