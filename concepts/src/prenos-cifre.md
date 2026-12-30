---
title: Carry propagation
serbian: Prenos cifre
summary: Računanje sa proizvoljno velikim brojevima, cifra po cifru, kao na papiru.
related: matematika, povezana-lista, izmena-u-mestu, mnozenje-na-papiru, sabiranje-po-blokovima, binarni-zapis, udvostrucavanje, xor
---
## Ideja

Kad broj ne staje ni u jedan ugrađeni tip, računa se kao u školi. Brojevi se potpišu jedan ispod drugog, krene se od jedinica i u svakoj koloni se saberu dve cifre i **prenos** iz prethodne kolone.

```niz
prenos | 1 1 1 0
prvi sabirak | _ 9 4 2
drugi sabirak | 9 4 6 5
```

Zbir u koloni se zatim deli na dva dela:

- `sum % 10` je cifra koja se piše;
- `sum / 10` je prenos u sledeću kolonu.

Najveći mogući zbir je 9 + 9 + 1 = 19, pa je prenos pri sabiranju dva broja uvek 0 ili 1.

## Kod

Cifre su ovde od jedinica naviše, pa kolona odgovara indeksu:

```rust
fn add(a: &[u8], b: &[u8]) -> Vec<u8> {
    let mut result = Vec::new();
    let mut carry = 0;
    for i in 0..a.len().max(b.len()) {
        let x = a.get(i).copied().unwrap_or(0);
        let y = b.get(i).copied().unwrap_or(0);
        let sum = x + y + carry;
        result.push(sum % 10);
        carry = sum / 10;
    }
    if carry > 0 {
        result.push(carry);
    }
    result
}

// 942 + 9465 = 10407
assert_eq!(add(&[2, 4, 9], &[5, 6, 4, 9]), [7, 0, 4, 0, 1]);
assert_eq!(add(&[5], &[5]), [0, 1]);
```

## Kad su cifre u uobičajenom redosledu

Ako je najviša cifra prva, ide se od kraja. Dodavanje jedinice ([Plus One](problem:0066#stani_ranije)) je najkraći primer, i pokazuje da se često može stati ranije:

```rust
fn plus_one(mut digits: Vec<i32>) -> Vec<i32> {
    for digit in digits.iter_mut().rev() {
        if *digit < 9 {
            *digit += 1;
            return digits; // nema prenosa, ostale cifre su tačne
        }
        *digit = 0; // 9 + 1 = 10: piši 0, prenesi 1
    }
    // Sve cifre su bile devetke: 999 + 1 = 1000.
    digits.insert(0, 1);
    digits
}

assert_eq!(plus_one(vec![1, 2, 9]), [1, 3, 0]);
assert_eq!(plus_one(vec![9, 9]), [1, 0, 0]);
```

## Druge osnove

Ništa u postupku nije vezano za broj 10. Za [binarne brojeve](pojam:binarni-zapis) se deli sa 2, kao u zadatku [Add Binary](problem:0067#cifra_po_cifra). Biblioteke za velike brojeve koriste osnovu 2³² ili 2⁶⁴: svaka „cifra“ je ceo mašinski broj, pa se jednim sabiranjem obradi mnogo decimalnih cifara odjednom. Više o tome: [Sabiranje po blokovima](pojam:sabiranje-po-blokovima).

```rust
/// Sabiranje sa „ciframa“ od 32 bita.
fn add_big(a: &[u32], b: &[u32]) -> Vec<u32> {
    let mut result = Vec::new();
    let mut carry = 0_u64;
    for i in 0..a.len().max(b.len()) {
        let x = u64::from(a.get(i).copied().unwrap_or(0));
        let y = u64::from(b.get(i).copied().unwrap_or(0));
        let sum = x + y + carry;
        result.push(sum as u32); // donja 32 bita
        carry = sum >> 32;       // ono što nije stalo
    }
    if carry > 0 {
        result.push(carry as u32);
    }
    result
}

assert_eq!(add_big(&[u32::MAX], &[1]), [0, 1]);
```

## Prenos unapred

Prenos koji putuje mesto po mesto je najsporiji deo sabiranja. Može i drugačije: za svako mesto se zapiše da li prenos **pravi** (dve jedinice) i da li ga **propušta** (tačno jedna). Dve susedne grupe se onda spoje u jednu dvaput dužu, pa je za 32 bita dovoljno pet koraka:

```rust
fn add(a: u32, b: u32) -> u32 {
    let (mut make, mut pass) = (a & b, a ^ b);
    for reach in [1, 2, 4, 8, 16] {
        // izlazi prenos iz desne grupe, a leva ga propusti
        make |= pass & (make << reach);
        pass &= pass << reach;
    }
    a ^ b ^ (make << 1)
}

assert_eq!(add(942, 9465), 10_407);
assert_eq!(add(u32::MAX, 1), 0); // prenos kroz sva 32 mesta
```

Tako su građeni sabirači u procesoru. Sva tri načina, jedan pored drugog: [Sum of Two Integers](problem:0371#prenos_unapred).

## Na šta paziti

- **Poslednji prenos.** Posle petlje može da ostane jedinica, i ona je nova najviša cifra.
- **Različite dužine.** Kraći broj se u mislima dopuni nulama.
- **Prenos kroz ceo broj.** Kod 99.999 + 1 prenos ide do kraja. Dobar je test, jer otkrije obe prethodne greške.
- **Vodeće nule.** Kod oduzimanja i množenja rezultat može da ih ima, pa ih treba ukloniti.

Korak po korak: [Add Two Numbers](problem:0002#u_mestu).

Kod množenja se prenos može odložiti do kraja: [Množenje na papiru](pojam:mnozenje-na-papiru).
