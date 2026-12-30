---
title: Block-wise addition
serbian: Sabiranje po blokovima
summary: Više cifara se obradi jednom operacijom, tako što ceo blok stane u jedan mašinski broj.
related: prenos-cifre, mnozenje-na-papiru, operacije-nad-bitovima, binarni-zapis, overflowing-add, from-be-bytes-i-to-be-bytes, chunks, majersov-postupak
---
## Ideja

Sabiranje cifru po cifru troši jednu operaciju procesora na račun tipa 1 + 1. Isti taj sabirač može da sabere brojeve od 64 bita, i to za isto vreme. Zato se više susednih cifara spoji u jedan **blok**, i blokovi se sabiraju kao da su krupne cifre.

```niz
cifre | [1] [2] [3] [4] (5) (6) (7) (8) {9} {9} {9} {9}
blokovi od četiri | [1234] (5678) {9999}
```

Postupak je ostao isti kao kod [prenosa cifre](pojam:prenos-cifre): kreće se od najnižeg bloka, a ono što ne stane prenosi se u sledeći. Promenila se samo osnova, sa 10 na 10.000.

## Tri načina da se napravi blok

**Decimalni blok.** Osam ili devet decimalnih cifara se pročita kao broj. Osnova je 10⁸, pa se prenos dobija deljenjem:

```rust
/// Brojevi su podeljeni u blokove od po osam cifara, najniži je prvi.
fn add(a: &[u32], b: &[u32]) -> Vec<u32> {
    const BASE: u32 = 100_000_000;
    let mut carry = 0;
    let mut result = Vec::new();
    for i in 0..a.len().max(b.len()) {
        let sum = a.get(i).unwrap_or(&0) + b.get(i).unwrap_or(&0) + carry;
        result.push(sum % BASE);
        carry = sum / BASE;
    }
    if carry > 0 {
        result.push(carry);
    }
    result
}

// 199.999.999 + 1 = 200.000.000
assert_eq!(add(&[99_999_999, 1], &[1]), [0, 2]);
```

Iste blokove, samo za množenje, koristi [Multiply Strings](problem:0043#blokovi).

**Pun mašinski broj.** Osnova je 2⁶⁴, i nijedan bit se ne baca. Prenos je prelivanje tipa, i daje ga [overflowing_add](pojam:overflowing-add). Tako rade biblioteke za velike brojeve.

**Cifre ostaju kakve jesu.** Znakovi iz teksta se ne prevode, nego se osam bajtova uzme kao jedan `u64`. Trik je u tome da se prenos natera da pređe iz jednog bajta u drugi. Njega objašnjava ostatak stranice.

## Prenos kroz bajtove

U tekstu `"0111"` svaka cifra zauzima ceo bajt. Kad se saberu dva bajta sa jedinicama, dobije se 2, i tu stane: do susednog bajta se stiže tek kod 256. Zato se na svaki bajt doda još 254:

| cifre i prenos | + 254 | ostaje u bajtu | poslednji bit | prenos |
|---|---|---|---|---|
| 0 | 254 | 254 | 0 | 0 |
| 1 | 255 | 255 | 1 | 0 |
| 2 | 256 | 0 | 0 | 1 |
| 3 | 257 | 1 | 1 | 1 |

Poslednje dve kolone su tačno pravilo binarnog sabiranja. Prenos pravi sam procesor, u toku jednog sabiranja:

```rust
const ONES: u64 = 0x0101_0101_0101_0101;
const FILL: u64 = 0xFEFE_FEFE_FEFE_FEFE; // 254 u svakom bajtu

/// Osam binarnih cifara, po jedna u bajtu. Vraća zbir i prenos iz bloka.
fn add_block(x: u64, y: u64, carry: bool) -> (u64, bool) {
    let (sum, over) = (x + u64::from(carry)).overflowing_add(y + FILL);
    (sum & ONES, over)
}

let load = |text: &[u8; 8]| u64::from_be_bytes(*text) & ONES;

let (sum, carry) = add_block(load(b"00001011"), load(b"00000111"), false);
assert_eq!(sum, load(b"00010010")); // 11 + 7 = 18
assert!(!carry);

let (sum, carry) = add_block(load(b"11111111"), load(b"00000001"), false);
assert_eq!(sum, 0); // 255 + 1 = 256, sve cifre su nule
assert!(carry); // a jedinica ide u sledeći blok
```

Na delu, sa ostatkom manjim od osam cifara i ranim zaustavljanjem: [Add Binary](problem:0067#blokovi).

## Isto za decimalne cifre

Granica je tada 10 umesto 2, pa se dodaje 246. Bajt iz kog prenos **nije** izašao ostaje uvećan za tih 246, i to mora da se skine:

```rust
const FILL: u64 = 0xF6F6_F6F6_F6F6_F6F6; // 246 u svakom bajtu

/// Osam decimalnih cifara, po jedna u bajtu, bez prenosa iz najvišeg.
fn add_digits(x: u64, y: u64) -> u64 {
    let sum = x + y + FILL;
    // Bajt bez prenosa je 246 ili više, pa mu je najviši bit jedinica.
    let kept = (sum >> 7) & 0x0101_0101_0101_0101;
    sum - kept * 246
}

let digits = u64::from_be_bytes;
assert_eq!(
    add_digits(digits([0, 0, 0, 0, 1, 9, 9, 5]), digits([0, 0, 0, 0, 0, 0, 0, 7])),
    digits([0, 0, 0, 0, 2, 0, 0, 2]) // 1995 + 7 = 2002
);
```

Ceo postupak, sa kraćim drugim brojem i prenosom na kraju: [Add Strings](problem:0415#blokovi). Tamo je izmeren i decimalni blok, pročitan kao broj; za samo sabiranje je sporiji, jer pretvaranje teksta u broj i nazad ide cifru po cifru.

## Zašto je brže

- Krugova petlje je osam puta manje.
- Prenos nije grananje, nego deo sabiranja. Kod nasumičnih cifara procesor ne može da pogodi hoće li ga biti, a ovde nema ni šta da pogađa.

Klasa složenosti se ne menja. Blok ima stalnu veličinu, pa je O(n) / 8 i dalje O(n). Menja se konstanta.

## Srodne tehnike

Kad se u jednom registru nalazi više malih vrednosti i obrađuju se zajedno, to se zove **SWAR** (na engleskom: *SIMD within a register*). Procesori imaju i posebne naredbe, SIMD, sa registrima od 16, 32 ili 64 bajta. Njih kompajler često sam upotrebi kad petlja nema prenos među elementima. Baš zbog prenosa ovde to ne može, pa se trik piše ručno.

Sličnu zamisao, više odgovora u jednom broju, koriste [Shift-And](pojam:shift-and) i [bitmaska](pojam:bitmaska).

## Na šta paziti

- **Ostatak.** Dužina retko bude deljiva sa veličinom bloka. Cifre koje pretiču se rade posebno, ili se blok dopuni nulama.
- **Blokovi se seku od kraja.** Sabiranje kreće od jedinica, pa nepotpun blok mora da bude na početku broja. Zato se koristi `rchunks`, a ne `chunks`. Vidi [chunks](pojam:chunks).
- **Redosled bajtova.** Poslednja cifra mora da bude u najnižem bajtu. Za to služi [from_be_bytes](pojam:from-be-bytes-i-to-be-bytes).
- **Prelivanje usput.** Pre svakog sabiranja proveri koliko najviše može da bude u bloku. U primeru iznad samo jedno sabiranje sme da se prelije, i baš ono to javlja.
- **Kratki brojevi.** Za nekoliko cifara je priprema skuplja od uštede. Običan postupak je tada jednako dobar, a mnogo čitljiviji.
