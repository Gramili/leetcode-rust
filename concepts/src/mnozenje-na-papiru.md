---
title: Long multiplication
serbian: Množenje na papiru
summary: Školski postupak za brojeve koji ne staju ni u jedan tip: svaka cifra sa svakom, pa sabiranje po mestima.
related: prenos-cifre, cifra-po-cifra, karacubin-algoritam, simulacija, matematika, chunks, deljenje-na-papiru
---
## Kada je potrebno

Najveći ugrađeni ceo broj, `u128`, ima 39 cifara. Za duže brojeve račun mora da se radi nad nizom cifara, onako kako se radi na papiru. To rade i biblioteke za velike brojeve.

Obrnut postupak, kad treba više cifara količnika nego što daje procesor, opisan je na stranici [Deljenje na papiru](pojam:deljenje-na-papiru).

## Gde ide koji proizvod

Cifra koja je p mesta od kraja vredi 10 na p. Proizvod cifara sa p i q mesta od kraja zato vredi 10 na (p + q), pa pripada mestu **p + q** od kraja. To je sve što treba znati: redovi sa papira služe samo da se mesta poravnaju.

Za 34 · 12, sa ciframa od jedinica naviše:

```niz
34 | [4] 3
12 | (2) 1
mesto | 0 1 2
zbir  | 8 10 3
```

Mesto 0 dobija 4 · 2 = 8. Mesto 1 dobija 3 · 2 i 4 · 1, dakle 10. Mesto 2 dobija 3 · 1 = 3. Posle prenosa je rezultat 408.

## Kod

Najčistije je u dva koraka: prvo se sabere sve, pa se jednom uradi [prenos](pojam:prenos-cifre).

```rust
/// Cifre su od jedinica naviše: 34 je [4, 3].
fn multiply(a: &[u32], b: &[u32]) -> Vec<u32> {
    let mut cells = vec![0; a.len() + b.len()];
    for (i, x) in a.iter().enumerate() {
        for (j, y) in b.iter().enumerate() {
            cells[i + j] += x * y;
        }
    }

    let mut carry = 0;
    for cell in &mut cells {
        let sum = *cell + carry;
        *cell = sum % 10;
        carry = sum / 10;
    }
    while cells.len() > 1 && cells.last() == Some(&0) {
        cells.pop(); // vodeće nule
    }
    cells
}

assert_eq!(multiply(&[4, 3], &[2, 1]), [8, 0, 4]);       // 34 * 12 = 408
assert_eq!(multiply(&[9, 9], &[9, 9]), [1, 0, 8, 9]);    // 99 * 99 = 9801
assert_eq!(multiply(&[5, 2], &[0]), [0]);                // 52 * 0
```

## Koliko mesta treba

Proizvod broja od m i broja od n cifara ima **m + n ili m + n − 1** cifru, osim kad je jedan od njih nula. Najveći slučaj: 99 · 99 = 9801, dva i dva daju četiri. Najmanji: 10 · 10 = 100, dva i dva daju tri. Niz dužine m + n je zato uvek dovoljan, a iz poslednjeg mesta nikad nema prenosa.

## Veća osnova

Postupak radi u svakoj osnovi, pa i u osnovi milion ili milijardu. Procesor množi velike brojeve jednako brzo kao male, pa se isplati da jedna „cifra“ bude blok od više pravih cifara.

```rust
/// Seče tekst na blokove po četiri cifre, od kraja.
fn blocks(number: &str) -> Vec<u64> {
    number
        .as_bytes()
        .rchunks(4)
        .map(|part| part.iter().fold(0, |n, c| n * 10 + u64::from(c - b'0')))
        .collect()
}

assert_eq!(blocks("12345678"), [5678, 1234]);
assert_eq!(blocks("100020003"), [3, 2, 1]);
```

Sa blokovima od osam cifara ima osam puta manje mesta, dakle 64 puta manje parova. U zadatku [Multiply Strings](problem:0043#blokovi) je to za 200 cifara desetinama puta brže od istog postupka [cifru po cifru](problem:0043#mesto_i_j).

Veličina bloka zavisi od tipa u kom se sabira. Proizvod dva bloka, puta broj blokova, mora da stane. Za osam cifara i `u64` to je 1.844 proizvoda.

## Ispis blokova

Svaki blok osim najvišeg mora da se dopuni nulama do pune dužine. Broj 100020003 iz primera je `[3, 2, 1]`, a ispis bez dopunjavanja bi dao 123.

```rust
let cells = [3, 2, 1];
let mut text = cells[2].to_string();
for cell in cells[..2].iter().rev() {
    text += &format!("{cell:04}");
}
assert_eq!(text, "100020003");
```

Zapis `{cell:04}` je objašnjen na stranici [format!](pojam:format).

## Množenje jednom cifrom

Kad je jedan činilac mali, dovoljna je jedna petlja. Tako se, na primer, računa faktorijel koji ne staje u tip:

```rust
fn times(digits: &mut Vec<u32>, factor: u32) {
    let mut carry = 0;
    for digit in digits.iter_mut() {
        let product = *digit * factor + carry;
        *digit = product % 10;
        carry = product / 10;
    }
    while carry > 0 {
        digits.push(carry % 10);
        carry /= 10;
    }
}

let mut digits = vec![1];
for k in 2..=30 {
    times(&mut digits, k);
}
let text: String = digits.iter().rev().map(u32::to_string).collect();
assert_eq!(text, "265252859812191058636308480000000"); // 30!
```

## Složenost

O(m · n), jer se svaka cifra sreće sa svakom. Za brojeve iste dužine je to O(n²). Za nekoliko stotina cifara bolje od toga nije ni potrebno. Za hiljade se koristi [Karacubin algoritam](pojam:karacubin-algoritam), a za desetine hiljada brza Furijeova transformacija.

## Zamke

- **Nula.** Brisanje vodećih nula mora da stane pre poslednje, inače je rezultat prazan tekst.
- **Prevelik međuzbir.** Ako se prenos odlaže, izračunaj najveći mogući zbir na jednom mestu, i proveri da staje u tip.
- **Smer.** Kad se cifre čuvaju sleva, mesta su i + j i i + j + 1. Kad se čuvaju od jedinica, samo i + j.
