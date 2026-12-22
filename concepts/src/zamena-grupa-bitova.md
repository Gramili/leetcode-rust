---
title: Swapping bit groups
serbian: Zamena grupa bitova
summary: Susedne grupe bitova zamene mesta jednom operacijom nad celim brojem; pet takvih zamena obrne 32 bita.
related: podeli-pa-vladaj, bitmaska, pomeranje-bitova, rotate-left-i-rotate-right, swap-i-reverse, operacije-nad-bitovima, binarni-zapis, from-be-bytes-i-to-be-bytes
---
## Čemu služi

Bitovi nekog broja treba da promene mesta: da se obrnu, da se zamene bajtovi, ili parni sa neparnim. Petlja bi ih premeštala jedan po jedan. Zamena grupa ih premešta **sve odjednom**, jer jedno pomeranje pomera ceo broj.

## Jedna zamena

Broj je podeljen na grupe iste veličine k, i svaki par susednih grupa treba da zameni mesta. Potrebna je [maska](pojam:bitmaska) sa jedinicama na desnoj grupi svakog para. Za k = 4 i osam bitova to je `0000 1111`.

```niz
x | {1} {0} {1} {1} (0) (0) (1) (0)
(x >> 4) i maska | ~0 ~0 ~0 ~0 {1} {0} {1} {1}
(x i maska) << 4 | (0) (0) (1) (0) ~0 ~0 ~0 ~0
spojeno | (0) (0) (1) (0) {1} {0} {1} {1}
```

Leve grupe siđu za k, pa maska obriše ono što nije njihovo. Desne se prvo izdvoje maskom, pa se popnu za k. Dva dela nemaju nijedno zajedničko mesto, pa ih „ili“ samo spoji.

```rust
/// Zameni susedne grupe od k bitova; maska označava desne grupe.
fn swap_groups(x: u32, k: u32, mask: u32) -> u32 {
    (x >> k & mask) | (x & mask) << k
}

// parni i neparni bitovi
assert_eq!(swap_groups(0b1001_1100, 1, 0x5555_5555), 0b0110_1100);
// bajtovi u svakoj polovini
assert_eq!(swap_groups(0x1234_5678, 8, 0x00FF_00FF), 0x3412_7856);
```

Ista zamena primenjena dvaput vraća broj na početak.

## Maske

Svaka je isti kratak obrazac, ponovljen do kraja broja:

| Grupa | Obrazac | Maska za 32 bita |
|---|---|---|
| 1 | 01 | `0x5555_5555` |
| 2 | 0011 | `0x3333_3333` |
| 4 | 0000 1111 | `0x0F0F_0F0F` |
| 8 | osam nula, osam jedinica | `0x00FF_00FF` |
| 16 | šesnaest nula, šesnaest jedinica | `0x0000_FFFF` |

Mogu i da se izračunaju: sve jedinice podeljene sa 2ᵏ + 1 daju masku za grupe od k.

```rust
let masks = [1, 2, 4, 8, 16].map(|k| u32::MAX / ((1 << k) + 1));
assert_eq!(
    masks,
    [0x5555_5555, 0x3333_3333, 0x0F0F_0F0F, 0x00FF_00FF, 0x0000_FFFF]
);
```

Za polovine maska nije potrebna, jer [rotacija](pojam:rotate-left-i-rotate-right) za pola dužine radi isto.

## Obrtanje celog broja

Zameni polovine, pa u svakoj polovini njene polovine, i tako do pojedinačnih bitova. To je [podeli pa vladaj](pojam:podeli-pa-vladaj), samo što se svi delovi iste veličine rade istom operacijom:

```rust
fn reverse(mut x: u32) -> u32 {
    x = x.rotate_left(16);
    x = (x >> 8 & 0x00FF_00FF) | (x & 0x00FF_00FF) << 8;
    x = (x >> 4 & 0x0F0F_0F0F) | (x & 0x0F0F_0F0F) << 4;
    x = (x >> 2 & 0x3333_3333) | (x & 0x3333_3333) << 2;
    (x >> 1 & 0x5555_5555) | (x & 0x5555_5555) << 1
}

assert_eq!(reverse(1), 0x8000_0000);
assert_eq!(reverse(43_261_596), 964_176_192);
assert_eq!(reverse(0x1234_5678), 0x1234_5678_u32.reverse_bits());
```

Sve zamene, sa bitovima koji se kreću, prikazuje [izabrano rešenje za Reverse Bits](problem:0190#zamene).

## Zašto je tačno

Mesto bita je broj od 0 do 31, dakle pet binarnih cifara. Zamena grupa od k bitova pomeri bit za k ulevo ili udesno, zavisno od toga u kojoj je grupi. U zapisu mesta to je **okretanje cifre koja vredi k**, i ničeg drugog.

```rust
// Bit na mestu 25 (11001) posle zamene grupa od 8 stoji na 17 (10001).
let x = 1_u32 << 25;
let y = (x >> 8 & 0x00FF_00FF) | (x & 0x00FF_00FF) << 8;
assert_eq!(y, 1 << (25 ^ 8));
assert_eq!(25 ^ 8, 17);
```

Pet zamena okrene svih pet cifara, a to je isto što i 31 − k, jer se 31 piše 11111:

```rust
for place in 0..32 {
    assert_eq!(place ^ 0b11111, 31 - place);
}
```

Odavde slede dve stvari. **Redosled zamena nije bitan**, jer svaka dira svoju cifru. I može se uraditi samo deo njih: bez zamene bitova, parova i četvorki ostaje obrtanje redosleda bajtova.

```rust
let x = 0x1234_5678_u32;
let bytes = (x >> 8 & 0x00FF_00FF) | (x & 0x00FF_00FF) << 8;
assert_eq!(bytes.rotate_left(16), x.swap_bytes());
assert_eq!(x.swap_bytes(), 0x7856_3412);
```

## Složenost

Za w bitova treba log₂ w zamena: pet za 32, šest za 64. Svaka je nekoliko operacija, bez grananja i bez čitanja memorije. Petlja bit po bit ima w krugova.

## Isti trik za druge poslove

Broj može da se posmatra kao red malih polja i da se sa svima radi odjednom. Tako se broje jedinice: prvo zbir u svakom paru, pa u svakoj četvorci, i tako dalje, sa istim maskama.

```rust
fn count_ones(mut x: u32) -> u32 {
    x = (x & 0x5555_5555) + (x >> 1 & 0x5555_5555);
    x = (x & 0x3333_3333) + (x >> 2 & 0x3333_3333);
    x = (x & 0x0F0F_0F0F) + (x >> 4 & 0x0F0F_0F0F);
    x = (x & 0x00FF_00FF) + (x >> 8 & 0x00FF_00FF);
    (x & 0x0000_FFFF) + (x >> 16)
}

for x in [0, 1, 0b1011, 0xF0F0, u32::MAX] {
    assert_eq!(count_ones(x), x.count_ones());
}
```

## Gotove metode

U Rustu su česti slučajevi već napisani: `reverse_bits`, `swap_bytes`, `rotate_left`, `count_ones`. Treba ih koristiti kad god odgovaraju, jer prevodilac za njih bira naredbe procesora. Ručna zamena ostaje za raspored koji nema ime, na primer za zamenu parnih i neparnih bitova.

## Kada ne pomaže

- **Raspored nije pravilan.** Ako svaki bit ide na svoje proizvoljno mesto, nema grupa koje se kreću zajedno. Tada ostaje petlja ili tabela.
- **Broj bitova nije stepen dvojke.** Za 10 bitova grupe ne mogu da se polove do kraja. Obrne se ceo broj, pa rezultat spusti na dno:

```rust
let x = 0b00_0000_1011_u32; // deset bitova
assert_eq!(x.reverse_bits() >> (32 - 10), 0b11_0100_0000);
```

## Zamke

- **Maska na pogrešnom mestu.** Leve grupe se odsecaju posle pomeranja, a desne pre. Obrnuto u oba slučaja traži i drugu, levu masku.
- **Pogrešna maska se prevodi bez greške.** Proveri sa po jednom jedinicom na svakom mestu: 32 testa pokriju sve.
- **Označen tip.** Pomeranje udesno kod `i32` dopisuje znak, pa gornje mesto može da bude pogrešno popunjeno. Računaj u `u32`.
