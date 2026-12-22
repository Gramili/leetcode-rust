---
title: wrapping_neg
summary: Promena znaka koja za najmanji broj vraća njega samog umesto da prekine program; postoji i za tipove bez znaka.
related: wrapping-add, unsigned-abs, min-max, brisanje-najnizeg-bita, trailing-zeros-i-count-ones, operacije-nad-bitovima, xor
docs: i32::wrapping_neg | https://doc.rust-lang.org/std/primitive.i32.html#method.wrapping_neg
docs: u32::wrapping_neg | https://doc.rust-lang.org/std/primitive.u32.html#method.wrapping_neg
docs: i32::checked_neg | https://doc.rust-lang.org/std/primitive.i32.html#method.checked_neg
---
## Šta radi

Za skoro svaki broj je isto što i minus ispred njega:

```rust
assert_eq!(5_i32.wrapping_neg(), -5);
assert_eq!((-5_i32).wrapping_neg(), 5);
assert_eq!(0_i32.wrapping_neg(), 0);
```

Razlika je u jednom jedinom broju. Tip `i32` ide od −2147483648 do 2147483647, pa najmanji broj nema pozitivan par. Običan minus tu izlazi iz opsega: u razvojnoj verziji prekida program, a u konačnoj, bez uključene provere, vraća isti broj. `wrapping_neg` uvek radi ovo drugo:

```rust
assert_eq!(i32::MIN.checked_neg(), None);
assert_eq!(i32::MIN.wrapping_neg(), i32::MIN);
```

## Zašto baš isti broj

U zapisu koji računari koriste, dvojnom komplementu, znak se menja tako što se **svi bitovi obrnu, pa se doda jedan**:

```rust
for x in [1, 5, -5, 0, 12_345, i32::MAX, i32::MIN] {
    assert_eq!(x.wrapping_neg(), (!x).wrapping_add(1));
}
```

Najmanji broj ima samo jednu jedinicu, na mestu znaka. Obrtanjem se od nje dobije nula i iza nje sve jedinice. Dodavanje jednog prenosi redom kroz sve te jedinice i vrati početni zapis. Na osam bitova:

```niz
i8::MIN         | [1] 0 0 0 0 0 0 0
obrnuti bitovi  | 0 1 1 1 1 1 1 1
plus jedan      | [1] 0 0 0 0 0 0 0
```

## Najčešća upotreba: najniža jedinica

Presek broja i njegovog negativnog para ostavlja samo najnižu jedinicu:

```niz
x         | 0 0 1 0 1 {1} 0 0
−x        | 1 1 0 1 0 {1} 0 0
x & −x    | 0 0 0 0 0 {1} 0 0
```

Levo od najniže jedinice su svi bitovi obrnuti, pa je presek nula. Desno od nje su u oba broja nule. Samo je ona sama jedinica u oba.

```rust
fn lowest_bit(x: i32) -> i32 {
    x & x.wrapping_neg()
}

assert_eq!(lowest_bit(0b0010_1100), 0b0000_0100);
assert_eq!(lowest_bit(-6), 2);
assert_eq!(lowest_bit(0), 0); // nula nema nijednu
```

Ovo je mesto gde `wrapping_neg` stvarno vredi. Broj koji nastane iz [XOR-a](pojam:xor) sme da bude bilo koji zapis, pa i `i32::MIN`:

```rust
# fn lowest_bit(x: i32) -> i32 { x & x.wrapping_neg() }
// 5 i ovaj broj se razlikuju samo u bitu znaka
let diff = 5 ^ -2_147_483_643;
assert_eq!(diff, i32::MIN);
assert_eq!(lowest_bit(diff), i32::MIN); // baš taj bit, bez prekida
```

Tako se bira bit za podelu u zadatku [Single Number III](problem:0260#podela). Sa `diff & -diff` bi rešenje prošlo skoro sve probe, a palo na ovoj.

## Tip bez znaka

Za `u32` operator `-` ne postoji, i prevodilac ga odbija:

```rust,compile_fail
let x = 12_u32;
let y = -x;
```

`wrapping_neg` postoji, i daje broj koji sa polaznim u zbiru pravi nulu, kad se višak iznad 32 bita odbaci:

```rust
let x = 12_u32;
assert_eq!(x.wrapping_neg(), 4_294_967_284);
assert_eq!(x.wrapping_add(x.wrapping_neg()), 0);
assert_eq!(x & x.wrapping_neg(), 4); // najniža jedinica, isto kao za i32
```

Za skup zapisan u [bitmaski](pojam:bitmaska) je ovo uobičajen oblik, jer se maske drže u tipu bez znaka.

## Srodne metode

| Metoda | Vraća | Za `i32::MIN` |
|---|---|---|
| `-x` | `i32` | prekid u razvojnoj verziji |
| `checked_neg()` | `Option<i32>` | `None` |
| `saturating_neg()` | `i32` | `i32::MAX`, dakle približno |
| `overflowing_neg()` | `(i32, bool)` | isti broj i `true` |
| `wrapping_neg()` | `i32` | isti broj |

```rust
assert_eq!(i32::MIN.saturating_neg(), i32::MAX);
assert_eq!(i32::MIN.overflowing_neg(), (i32::MIN, true));
assert_eq!(7_i32.overflowing_neg(), (-7, false));
```

## Kada ne treba

- **Kad broj znači količinu.** Stanje na računu ili temperatura posle promene znaka ne smeju tiho da ostanu isti. Tu ide `checked_neg`, ili širi tip.
- **Kad treba apsolutna vrednost.** Za to je [unsigned_abs](pojam:unsigned-abs), koji je tačan za svaki broj.
- **Kad je dovoljan redni broj bita.** `trailing_zeros` ga daje direktno, bez izdvajanja; vidi [trailing_zeros i count_ones](pojam:trailing-zeros-i-count-ones).

Pravilo je isto kao za [wrapping_add](pojam:wrapping-add): „wrapping“ znači da su važni **bitovi**, a ne vrednost broja.
