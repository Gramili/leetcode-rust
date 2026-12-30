---
title: Clearing the lowest set bit
serbian: Brisanje najnižeg bita
summary: Izraz n & (n − 1) gasi najnižu jedinicu broja i ne dira ostale, pa se preko jedinica prelazi bez zadržavanja na nulama.
related: operacije-nad-bitovima, bitmaska, trailing-zeros-i-count-ones, pomeranje-bitova, gosperov-postupak, binarni-zapis, wrapping-neg
docs: u32::count_ones | https://doc.rust-lang.org/std/primitive.u32.html#method.count_ones
docs: u32::trailing_zeros | https://doc.rust-lang.org/std/primitive.u32.html#method.trailing_zeros
docs: u32::is_power_of_two | https://doc.rust-lang.org/std/primitive.u32.html#method.is_power_of_two
---
## Čemu služi

Broj od 32 bita često ima samo nekoliko jedinica. Petlja koja gleda mesto po mesto ipak prođe i kroz sve nule između njih. Ovaj trik skače pravo sa jedne jedinice na sledeću:

`n & (n - 1)` je broj n bez svoje najniže jedinice.

Najniža znači krajnja desna, ona sa najmanjom vrednošću. Sve ostale jedinice ostaju gde su bile.

## Kako radi

Oduzimanje jedinice u binarnom zapisu pozajmljuje isto kao u dekadnom. Kao što je 5200 − 1 = 5199, gde se menja samo deo od poslednje cifre koja nije nula, tako se i ovde menja samo deo od najniže jedinice nadesno:

```niz
n     | 1 0 1 1 0 {1} 0 0
n − 1 | 1 0 1 1 0 (0) (1) (1)
n & (n − 1) | 1 0 1 1 0 [0] [0] [0]
```

```rust
let n = 0b1011_0100_u32;
assert_eq!(n - 1, 0b1011_0011);
assert_eq!(n & (n - 1), 0b1011_0000);
```

## Zašto je tačno

Zapis svakog broja većeg od nule ima oblik: neki početak P, zatim najniža jedinica, zatim nekoliko nula (možda nijedna). Za broj za jedan manji važi:

| | početak | mesto najniže jedinice | ostatak |
|---|---|---|---|
| n | P | 1 | 0…0 |
| n − 1 | P | 0 | 1…1 |
| presek | P | 0 | 0…0 |

Početak je isti u oba reda, pa ga presek zadrži. Na svakom drugom mestu bar jedan red ima nulu, pa presek tamo da nulu. Nestala je dakle samo jedna jedinica.

## Brojanje jedinica

Ako svaki potez ugasi tačno jednu, broj poteza do nule je broj jedinica:

```rust
fn ones(mut n: u32) -> u32 {
    let mut count = 0;
    while n != 0 {
        n &= n - 1;
        count += 1;
    }
    count
}

assert_eq!(ones(0b1011), 3);
assert_eq!(ones(1 << 31), 1); // jedan krug, a ne 32
assert_eq!(ones(u32::MAX), 32);
assert_eq!(ones(0), 0);
```

Korak po korak je u zadatku [Number of 1 Bits](problem:0191#brisanje). Postupak je poznat pod imenom Brajana Kernigana, jer se javlja kao vežba u knjizi o jeziku C čiji je on koautor.

## Obilazak skupa

Kad je broj [bitmaska](pojam:bitmaska), jedinice su članovi skupa. Mesto najniže daje `trailing_zeros`, a zatim se ona ugasi:

```rust
fn members(mut set: u32) -> Vec<u32> {
    let mut out = Vec::new();
    while set != 0 {
        out.push(set.trailing_zeros());
        set &= set - 1;
    }
    out
}

assert_eq!(members(0b1001_0010), [1, 4, 7]);
```

Petlja ima onoliko krugova koliko skup ima članova. Ovo je najčešća upotreba u stvarnim programima, jer za samo brojanje postoji gotova metoda.

## Stepen dvojke

Stepen dvojke ima jednu jedinicu, pa posle jednog brisanja ostaje nula. Zato je provera jedan izraz:

```rust
fn power_of_two(n: u32) -> bool {
    n != 0 && n & (n - 1) == 0
}

for n in 0..2_000 {
    assert_eq!(power_of_two(n), n.is_power_of_two());
}
```

Ispitivanje nule nije ukras: bez njega bi se od nule oduzimalo, a ona nije stepen dvojke. Tako radi izabrano rešenje u zadatku [Power of Two](problem:0231#bit). U zadatku [Power of Four](problem:0342#parno_mesto) se u istom preseku proveri i da li ta jedina jedinica stoji na parnom mestu.

## Zajednički početak raspona

Ako se od većeg broja brišu najniže jedinice dok ne padne na manji ili ispod njega, ostane zajednički početak dva zapisa. To je presek svih brojeva između njih:

```rust
fn range_and(left: u32, mut right: u32) -> u32 {
    while right > left {
        right &= right - 1;
    }
    right
}

assert_eq!(range_and(5, 7), 4); // 101, 110, 111 imaju zajedničko 1__
assert_eq!(range_and(5, 7), 5 & 6 & 7);
assert_eq!(range_and(1, 4), 0);
```

Dok je `right` veći od `left`, u rasponu postoji i broj sa istim početkom, a sa nulom na mestu najniže jedinice broja `right`. Presek je zato ne bi ni zadržao, pa sme odmah da se obriše. Na delu: [Bitwise AND of Numbers Range](problem:0201#brisanje).

## Srodni izrazi

| Izraz | Šta daje za n = 1011 0100 |
|---|---|
| `n & (n - 1)` | 1011 0000, bez najniže jedinice |
| `n & n.wrapping_neg()` | 0000 0100, samo najniža jedinica |
| `n \| (n - 1)` | 1011 0111, nule desno od nje popunjene |
| `n \| (n + 1)` | 1011 0101, najniža **nula** postaje jedinica |

```rust
let n = 0b1011_0100_u32;
assert_eq!(n & n.wrapping_neg(), 0b0000_0100);
assert_eq!(n | (n - 1), 0b1011_0111);
assert_eq!(n | (n + 1), 0b1011_0101);
```

Zašto radi oblik sa `wrapping_neg`, piše na stranici [wrapping_neg](pojam:wrapping-neg). Izdvojena jedinica služi za podelu niza u zadatku [Single Number III](problem:0260#podela).

## Zamke

- **Nula.** `0_u32 - 1` u razvojnoj verziji prekida program. Uslov `n != 0` mora da stoji pre oduzimanja. Ako nula sme da se pojavi, može i `n & n.wrapping_sub(1)`, koji za nulu daje nulu.
- **Prednost operatora.** U Rustu se `n & n - 1` čita kao `n & (n - 1)`, jer oduzimanje ide pre preseka. Zagrade ipak pomažu čitaocu. Poređenje u Rustu ide posle preseka, pa `n & (n - 1) == 0` znači ono što izgleda; u jeziku C ne bi.
- **Tip sa znakom.** Za `i32::MIN` oduzimanje izlazi iz opsega. Broj prvo treba pretvoriti sa `as u32`.

```rust
assert_eq!(0_u32 & 0_u32.wrapping_sub(1), 0);
assert_eq!(i32::MIN.checked_sub(1), None);
let n = i32::MIN as u32;
assert_eq!(n & (n - 1), 0); // jedna jedinica, na mestu 31
```

## Kada ne pomaže

- **Treba samo broj jedinica.** Za to je `count_ones`. Izmereno u zadatku [191](problem:0191#zbirovi), petlja sa brisanjem je brža od njega samo za broj sa nekoliko jedinica, a za gust broj je više puta sporija.
- **Jedinica ima mnogo.** Broj krugova je tada blizu broja bitova, i dobitka prema običnoj petlji gotovo da nema.
- **Traži se najviša jedinica.** Trik radi samo zdesna. Za levu stranu služi [leading_zeros](pojam:leading-zeros-i-ilog2).

## Složenost

Jedno brisanje su dve operacije. Petlja do nule je **O(k)**, gde je k broj jedinica, i ne troši memoriju. U najgorem slučaju k je širina broja.
