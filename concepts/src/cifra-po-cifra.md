---
title: Digit by digit
serbian: Cifra po cifra
summary: Broj se rastavlja deljenjem sa 10 i sastavlja množenjem sa 10, bez pretvaranja u tekst.
related: matematika, prenos-cifre, rev, parse, rimski-brojevi, mnozenje-na-papiru, cifarski-dp, digitalni-koren
---
## Dve osnovne operacije

Broj je u računaru zapisan binarno, pa njegove decimalne cifre ne postoje kao niz koji može da se čita. Do njih se dolazi računanjem:

- `n % 10` je poslednja cifra;
- `n / 10` je broj bez poslednje cifre.

```niz
n = 942 | 9 4 [2]
n % 10 = 2, n / 10 = 94 | 9 [4] ~2
n % 10 = 4, n / 10 = 9 | [9] ~4 ~2
```

Cifre izlaze **od kraja**. Nekad to baš odgovara, a nekad se mora paziti da se ne dobije obrnut redosled.

## Sastavljanje broja

Obrnut postupak: postojeći broj se pomnoži sa 10, pa se doda nova cifra. Time se sve dosadašnje cifre pomere za jedno mesto ulevo.

```rust
let mut value = 0;
for digit in [9, 4, 2] {
    value = value * 10 + digit; // 9, pa 94, pa 942
}
assert_eq!(value, 942);
```

## Spojeno: obrtanje broja

Ako se cifre skidaju sa kraja jednog broja i dodaju na kraj drugog, dobija se obrnut broj:

```rust
fn reversed(mut n: u64) -> u64 {
    let mut result = 0;
    while n > 0 {
        result = result * 10 + n % 10;
        n /= 10;
    }
    result
}

assert_eq!(reversed(942), 249);
assert_eq!(reversed(1200), 21); // nule sa kraja postaju vodeće i nestaju
```

Drugi primer pokazuje da obrtanje dva puta ne vraća uvek početni broj.

## Koliko koraka ima

Petlja se ponovi jednom za svaku cifru. Broj n ima otprilike log₁₀ n cifara, pa je vreme **O(log n)**. Za najveći `i32` to je samo 10 koraka.

Ako se kaže „O(n)“, obično se misli na broj cifara, a ne na vrednost broja. Vredi uvek proveriti šta u tekstu znači n.

## Prekoračenje

Množenje sa 10 brzo stiže do granice tipa. Za `i32` je granica 2.147.483.647, pa već desetocifren broj možda ne staje. Provera mora da bude **pre** računanja, ili ugrađena u njega:

```rust
fn push_digit(value: i32, digit: i32) -> Option<i32> {
    value.checked_mul(10)?.checked_add(digit)
}

assert_eq!(push_digit(214_748_364, 7), Some(i32::MAX));
assert_eq!(push_digit(214_748_364, 8), None);
```

## Negativni brojevi

U Rustu deljenje zaokružuje ka nuli, a ostatak zadržava znak deljenika. Zato isti postupak radi i za negativne brojeve, samo su i cifre negativne:

```rust
assert_eq!(-942 % 10, -2);
assert_eq!(-942 / 10, -94);
```

Nije potrebno prvo uzeti apsolutnu vrednost. To je i bolje, jer `i32::MIN` nema pozitivnog para: 2.147.483.648 ne staje u `i32`.

## Cifra kao znak

Kad broj stiže kao tekst, znak se u vrednost pretvara oduzimanjem koda znaka `'0'`, jer su kodovi cifara uzastopni:

```rust
let byte = b'7';
assert_eq!(byte - b'0', 7);
assert_eq!('7'.to_digit(10), Some(7));
```

Kad se od cifara traži samo zbir sveden na jednu cifru, ne moraju ni da se rastavljaju: dovoljan je ostatak pri deljenju sa 9. Vidi [digitalni koren](pojam:digitalni-koren) i zadatak [Add Digits](problem:0258#formula).

Isti postupak u binarnom zapisu daje količnik bez deljenja: [Divide Two Integers](problem:0029#bit_po_bit).

Cifre odgovora mogu da nastaju i sleva, jedna po jedna, kad se za svaku zna koliko mogućnosti nosi. U zadatku [K-th Smallest in Lexicographical Order](problem:0440#cifre) je svaka cifra količnik, a ostatak ide na sledeću.
