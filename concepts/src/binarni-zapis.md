---
title: Binary representation
serbian: Binarni zapis
summary: Zapis broja sa samo dve cifre, u kome svako mesto vredi dvaput više od prethodnog. Tako su brojevi zapisani u računaru.
related: operacije-nad-bitovima, pomeranje-bitova, matematika, prenos-cifre, cifra-po-cifra, udvostrucavanje, brzo-stepenovanje, grejov-kod
---
## Ideja

U decimalnom zapisu mesta vrede 1, 10, 100, 1000. U binarnom vrede 1, 2, 4, 8, a cifre su samo 0 i 1. Broj se čita tako što se saberu vrednosti mesta na kojima stoji jedinica:

```niz
mesto vredi | 16 8 4 2 1
cifra | [1] 0 [1] [1] 0
doprinos | 16 _ 4 2 _
```

Dakle, 10110 je 16 + 4 + 2 = 22. Jedna binarna cifra se zove **bit**. Računar ih koristi jer se dva stanja, ima napona i nema napona, razlikuju mnogo pouzdanije nego deset.

Isti broj može da se napiše na više načina, a vrednost je ista:

```rust
assert_eq!(0b10110, 22);
assert_eq!(0x16, 22); // heksadecimalno: 1 · 16 + 6
```

## Od binarnog ka broju

Čita se sleva. Pre svake nove cifre se dosadašnja vrednost udvostruči, jer se sve što je već pročitano pomera za jedno mesto ulevo:

```rust
fn parse_binary(text: &str) -> u32 {
    text.bytes().fold(0, |value, c| value * 2 + u32::from(c - b'0'))
}

// 1, 2, 5, 11, 22
assert_eq!(parse_binary("10110"), 22);
```

Ovo je isti postupak kao u desetičnom zapisu, samo sa 2 umesto 10. Vidi [Cifra po cifra](pojam:cifra-po-cifra).

## Od broja ka binarnom

U obrnutom smeru se deli sa 2. Ostatak je poslednja cifra, a količnik je broj bez nje. Cifre izlaze **od kraja**, pa se na kraju okrenu:

```rust
fn to_binary(mut value: u32) -> String {
    let mut digits = Vec::new();
    loop {
        digits.push(if value % 2 == 1 { '1' } else { '0' });
        value /= 2;
        if value == 0 {
            break; // provera je na kraju, pa nula daje „0“, a ne prazan tekst
        }
    }
    digits.iter().rev().collect()
}

assert_eq!(to_binary(22), "10110");
assert_eq!(to_binary(0), "0");
```

## Gotovi alati u Rustu

```rust
assert_eq!(u32::from_str_radix("10110", 2), Ok(22));
assert_eq!(format!("{:b}", 22), "10110");
assert_eq!(format!("{:08b}", 22), "00010110"); // dopunjeno nulama do osam mesta
```

Oba rade samo za brojeve koji staju u ugrađeni tip. U `u64` staju 64 binarne cifre, a u `u128` ih staje 128. Za tekst od 10.000 cifara mora da se računa nad samim tekstom, i to traži zadatak [Add Binary](problem:0067).

## Sabiranje

Pravilo je kao u školi, samo što prenos nastaje već kod dvojke:

```niz
prenos | 1 1 1 0
prvi | _ 1 1 0
drugi | _ 0 1 1
```

Zdesna: 0 + 1 = 1. Zatim 1 + 1 = 10, piše se 0 i prenosi 1. Zatim 1 + 0 + 1 = 10, opet isto. Na kraju ostane prenos: 110 + 011 = 1001, to jest 6 + 3 = 9.

Sve moguće kolone staju u četiri reda:

| cifre i prenos zajedno | piše se | prenosi se |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 1 | 0 |
| 2 | 0 | 1 |
| 3 | 1 | 1 |

Za dve cifre bez prenosa, ono što se piše je XOR, a ono što se prenosi je AND:

```rust
for (x, y) in [(0, 0), (0, 1), (1, 0), (1, 1)] {
    assert_eq!(x ^ y, (x + y) % 2);
    assert_eq!(x & y, (x + y) / 2);
}
```

Otud i sabiranje bez znaka plus: XOR da zbir bez prenosa, AND prenose, pa se prenosi pomere za jedno mesto i dodaju na isti način, dok ih ne nestane.

```rust
fn add(mut sum: u32, mut carry: u32) -> u32 {
    while carry != 0 {
        let next = (sum & carry) << 1;
        sum ^= carry;
        carry = next;
    }
    sum
}

assert_eq!(add(0b110, 0b011), 0b1001);
```

Korak po korak, nad ciframa u nizu: [XOR i AND](problem:0067#xor_and).

## Koliko cifara ima broj

Broj n veći od nule ima ⌊log₂ n⌋ + 1 binarnih cifara. Najveći broj sa k cifara je 2ᵏ − 1, dakle same jedinice. Dodavanjem jedan dobija se 2ᵏ, jedinica i k nula, kao što je 999 + 1 = 1000.

```rust
assert_eq!(1000_u32.ilog2() + 1, 10);
assert_eq!(0b1111 + 1, 0b10000);
assert_eq!(u8::MAX, 0b1111_1111);
```

Zapis je oko 3,3 puta duži od decimalnog. Broj od milijardu, deset decimalnih cifara, ima 30 binarnih.

## Parnost i deljenje sa dva

- Poslednja cifra kaže da li je broj paran: 0 je paran, 1 je neparan.
- Brisanje poslednje cifre je deljenje sa 2, a dopisivanje nule je množenje sa 2. U kodu su to [pomeranja bitova](pojam:pomeranje-bitova) `>> 1` i `<< 1`.

```rust
assert_eq!(0b10110 & 1, 0);
assert_eq!(0b10110 >> 1, 0b1011);
assert_eq!(0b10110 << 1, 0b101100);
```

## Na šta paziti

- **Tekst nije broj.** Tekst `"10110"` je pet bajtova sa kodovima 49 i 48. Broj 22 je jedan bajt. Operacije nad bitovima rade nad brojem, a ne nad tekstom.
- **Smer.** Prva cifra teksta je najviša, a bit sa rednim brojem 0 je najniži. Pri prelasku iz jednog u drugo redosled se obrće.
- **Vodeće nule.** Zbir ili razlika mogu da ih imaju. Pri brisanju mora da ostane bar jedna cifra.
- **Negativni brojevi.** Minus se u računaru ne čuva kao posebna cifra. Za `i8` se −1 zapisuje kao osam jedinica:

```rust
assert_eq!(format!("{:b}", -1_i8), "11111111");
```
