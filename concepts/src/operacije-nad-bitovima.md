---
title: Bit manipulation
serbian: Operacije nad bitovima
summary: Broj gledan kao niz nula i jedinica, i operacije koje rade sa svim ciframa odjednom.
related: matematika, xor, pakovanje-u-bite, zamena-grupa-bitova, brojanje-bitova-po-mestu, pomeranje-bitova, udvostrucavanje, unsigned-abs, cifra-po-cifra, bitmaska, trailing-zeros-i-count-ones, shift-and, brzo-stepenovanje, binarni-zapis, grejov-kod
---
## Šta spada ovde

Ceo broj je u memoriji niz binarnih cifara, bitova. Većina programa to zanemari i radi sa vrednošću. U ovu temu idu zadaci u kojima je sam zapis koristan: kad je zabranjeno množenje, kad svaki bit označava nešto posebno, ili kad se traži broj koji se pojavljuje neparan broj puta.

## Binarni zapis

Svako mesto vredi dvostruko više od onog desno od njega:

```niz
vrednost mesta | 128 64 32 16 8 4 2 1
broj 100       | ~0 {1} {1} ~0 ~0 {1} ~0 ~0
```

100 = 64 + 32 + 4. U Rustu se binarni zapis piše sa `0b`, a ispisuje oznakom `{:b}`:

```rust
assert_eq!(0b0110_0100, 100);
assert_eq!(format!("{:b}", 100), "1100100");
assert_eq!(format!("{:08b}", 100), "01100100"); // dopunjeno nulama do 8
```

## Osnovne operacije

| Operator | Ime | Bit rezultata je 1 kad |
|---|---|---|
| `a & b` | i | su oba 1 |
| `a \| b` | ili | je bar jedan 1 |
| `a ^ b` | isključivo ili | su različiti |
| `!a` | ne | je polazni 0 |
| `a << k` | pomeranje ulevo | zapis se pomeri za k mesta |
| `a >> k` | pomeranje udesno | zapis se pomeri za k mesta |

```rust
assert_eq!(0b1100 & 0b1010, 0b1000);
assert_eq!(0b1100 | 0b1010, 0b1110);
assert_eq!(0b1100 ^ 0b1010, 0b0110);
assert_eq!(!0b1100_u8, 0b1111_0011);
```

U mnogim jezicima se „ne“ piše `~`, a u Rustu `!`, isto kao za logičke vrednosti. Pomeranje ima svoju stranicu: [Pomeranje bitova](pojam:pomeranje-bitova).

## Rad sa jednim bitom

Broj `1 << k` ima jedinicu samo na mestu k. Takav broj se zove maska, i sa njim se čita ili menja jedno mesto:

```rust
let x = 0b1010_u32;

assert_eq!(x >> 1 & 1, 1);             // pročitaj bit 1
assert_eq!(x | 1 << 2, 0b1110);        // postavi bit 2 na 1
assert_eq!(x & !(1 << 3), 0b0010);     // postavi bit 3 na 0
assert_eq!(x ^ 1 << 0, 0b1011);        // obrni bit 0
```

U zadatku [Divide Two Integers](problem:0029#bit_po_bit) se tako upisuje cifra po cifra količnika: `quotient |= 1 << shift`.

## Korisne osobine

**Parnost.** Poslednja cifra vredi 1, a sve ostale su parne. Zato `x & 1` kaže da li je broj neparan.

**Stepen dvojke** ima tačno jednu jedinicu. Oduzimanje jedinice je pretvori u nulu, a sve desno od nje u jedinice, pa zajedničkih mesta nema:

```rust
let is_power = |x: u32| x != 0 && x & (x - 1) == 0;

assert!(is_power(64));
assert!(!is_power(100));
assert!(64_u32.is_power_of_two()); // isto, iz biblioteke
```

**Broj sam sa sobom daje nulu** pod `^`, a redosled nije bitan. Ako se svi brojevi u nizu javljaju dvaput osim jednog, svi parovi se ponište:

```rust
let nums = [4, 1, 2, 1, 2];
assert_eq!(nums.iter().fold(0, |all, x| all ^ x), 4);
```

Zašto to radi i gde prestaje da radi opisuje stranica [XOR](pojam:xor).

**Brojanje jedinica i nula** postoji kao metoda, i obično je jedna naredba procesora:

```rust
assert_eq!(100_u32.count_ones(), 3);
assert_eq!(100_u32.leading_zeros(), 25);  // 32 mesta, a zapis ima 7
assert_eq!(100_u32.trailing_zeros(), 2);  // deljiv sa 4, ali ne i sa 8
```

## Skup zapisan u jednom broju

Ako mogućih elemenata ima najviše 32 ili 64, ceo skup može da stane u jedan broj. Bit na mestu k kaže da li je element k u skupu:

```rust
/// Da li tekst od malih slova ima neko slovo dvaput.
fn has_repeat(text: &str) -> bool {
    let mut seen = 0_u32;
    for b in text.bytes() {
        let bit = 1 << (b - b'a');
        if seen & bit != 0 {
            return true;
        }
        seen |= bit;
    }
    false
}

assert!(has_repeat("kosa".repeat(2).as_str()));
assert!(!has_repeat("kosa"));
```

Provera i dodavanje su po jedna operacija, bez heša i bez memorije na heap-u.

## Negativni brojevi

Označeni tipovi koriste **dvojni komplement**. Bit na početku ima negativnu vrednost: kod `i8` mesta vrede −128, 64, 32, …, 1.

```rust
assert_eq!(-1_i8 as u8, 0b1111_1111);
assert_eq!(i8::MIN as u8, 0b1000_0000);
assert_eq!(!5_i32 + 1, -5); // obrni sve bitove i dodaj 1
```

Posledica je da negativnih brojeva ima jedan više nego pozitivnih. Zato `i32::MIN` nema pozitivan par, što je zamka u svakom zadatku sa apsolutnom vrednošću. Vidi [unsigned_abs](pojam:unsigned-abs).

## Zamke

- **Redosled operacija.** U Rustu se `x & 1 == 0` čita kao `(x & 1) == 0`, kako se i očekuje. U jeziku C je obrnuto, pa prepisan kod vredi dopuniti zagradama. Zagrade pomažu i kad se mešaju `<<` i `&`.
- **Aritmetika pre pomeranja.** `1 << n - 1` znači `1 << (n - 1)`, a ne `(1 << n) - 1`.
- **Nula.** Nema nijednu jedinicu, pa izrazi kao `x & (x - 1)` za nju traže posebnu proveru. Kod brojeva bez znaka bi `x - 1` bilo i prekoračenje.

## Kada ne koristiti

Kompajler sam pretvara množenje i deljenje stepenom dvojke u pomeranje. Pisati `x << 3` umesto `x * 8` radi brzine nema smisla, a čitaocu je teže. Bitovi su na mestu kad je zadatak o njima, ili kad zapis nosi značenje.

Skup zapisan u jednom broju je opisan na stranici [Bitmaska](pojam:bitmaska), a brojanje jedinica i prolaz kroz njih na stranici [trailing_zeros i count_ones](pojam:trailing-zeros-i-count-ones).
