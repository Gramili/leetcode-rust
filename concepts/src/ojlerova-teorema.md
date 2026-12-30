---
title: Euler's theorem
serbian: Ojlerova teorema
summary: Stepeni se pri računanju sa ostatkom ponavljaju, a teorema unapred kaže na koliko koraka. Zato se ogroman izložilac svede na mali.
related: modularna-aritmetika, brzo-stepenovanje, najveci-zajednicki-delilac, ciklus-i-korak, probno-deljenje, matematika, cifra-po-cifra
---
## Tvrdnja

Ako a i m nemaju zajedničkog činioca većeg od 1, onda

**a na φ(m) daje ostatak 1 pri deljenju sa m.**

Ovde je φ(m) (čita se „fi od m“) **količina brojeva od 1 do m koji sa m nemaju zajedničkog činioca**. Za m = 10 su to 1, 3, 7 i 9, pa je φ(10) = 4. Zato je poslednja cifra četvrtog stepena broja 3, 7 ili 9 uvek 1: 81, 2401, 6561.

```rust
fn gcd(a: u64, b: u64) -> u64 {
    if b == 0 { a } else { gcd(b, a % b) }
}

/// Po definiciji: prebroj one bez zajedničkog činioca.
fn phi(m: u64) -> u64 {
    (1..=m).filter(|&x| gcd(x, m) == 1).count() as u64
}

fn power(a: u64, e: u64, m: u64) -> u64 {
    (0..e).fold(1 % m, |r, _| r * a % m)
}

assert_eq!(phi(10), 4);
for m in 1..60 {
    for a in (1..=m).filter(|&a| gcd(a, m) == 1) {
        assert_eq!(power(a, phi(m), m), 1 % m);
    }
}
```

Za prost broj p svi brojevi od 1 do p − 1 su bez zajedničkog činioca sa njim, pa je φ(p) = p − 1. Taj slučaj se zove **mala Fermaova teorema**.

Teorema nema veze sa [Ojlerovim putem](pojam:ojlerov-put) kroz graf, osim što nosi ime istog čoveka.

## Zašto je tačno

Uzmi sve ostatke koji sa m nemaju zajedničkog činioca. Za m = 10 su to 1, 3, 7, 9. Pomnoži svaki sa a = 3 i uzmi ostatak:

```niz
ostaci        | 1 3 7 9
puta 3        | 3 9 21 27
ostatak sa 10 | {3} {9} {1} {7}
```

Dobijeni su isti brojevi, samo ispremeštani. Tako je uvek, iz dva razloga:

- Proizvod dva broja bez zajedničkog činioca sa m ga takođe nema, pa se ostaje u istom skupu.
- Dva različita ostatka x i y ne mogu da daju isti. Tada bi a · (x − y) bilo deljivo sa m, a pošto a sa m nema ništa zajedničko, x − y bi moralo da bude deljivo sa m.

Proizvod svih brojeva u gornjem i u donjem redu je zato isti ostatak, nazovimo ga P. U donjem redu je svaki od φ(m) činilaca pomnožen sa a, pa je P · a na φ(m) isto što i P. Kako ni P nema zajedničkog činioca sa m, sme da se skrati. Ostaje da a na φ(m) daje 1.

## Kako se računa φ

Brojanje po definiciji je sporo. Kad se m rastavi na proste činioce, svaki prost p ukloni svaki p-ti broj:

φ(m) = m · (1 − 1/p) · (1 − 1/q) · …

Za proizvod dva različita prosta broja to je (p − 1)(q − 1). Na primer, 1337 = 7 · 191, pa je φ(1337) = 6 · 190 = 1140. Prosti činioci se nalaze [probnim deljenjem](pojam:probno-deljenje):

```rust
fn phi(mut m: u64) -> u64 {
    let (mut result, mut p) = (m, 2);
    while p * p <= m {
        if m % p == 0 {
            result -= result / p; // otpada svaki p-ti
            while m % p == 0 {
                m /= p;
            }
        }
        p += 1;
    }
    if m > 1 {
        result -= result / m; // ostao je jedan veliki prost činilac
    }
    result
}

assert_eq!(phi(10), 4);
assert_eq!(phi(1337), 1140);
assert_eq!(phi(1_000_000_007), 1_000_000_006); // prost broj
assert_eq!(phi(8), 4); // 1, 3, 5, 7
```

## Čemu služi: mali izložilac umesto ogromnog

Ako a na φ(m) daje 1, onda množenje sa njim ne menja ostatak. Od izložioca zato mogu da se odbace svi puni umnošci broja φ(m), i ostaje samo njegov ostatak.

Koja je poslednja cifra broja 7 na 222? φ(10) = 4, a 222 pri deljenju sa 4 daje 2. Dovoljno je 7 na 2, što je 49, dakle cifra je 9.

```rust
let last = (0..222).fold(1, |r, _| r * 7 % 10);
assert_eq!(last, 9);
assert_eq!(7 * 7 % 10, 9);
```

U zadatku [Super Pow](problem:0372#svodjenje_izlozioca) izložilac ima do 2000 cifara. Čita se cifru po cifru i odmah svodi na ostatak sa 1140, a posle toga je dovoljno jedno obično [brzo stepenovanje](pojam:brzo-stepenovanje).

Uoči da postoje **dva različita modula**: osnova se svodi sa m, a izložilac sa φ(m). Zamena ta dva je najčešća greška.

```rust
// 3 na 12, sa modulom 10
assert_eq!(3_u64.pow(12) % 10, 1);
assert_eq!(3_u64.pow(12 % 4) % 10, 1); // izložilac sa φ(10) = 4: tačno
assert_eq!(3_u64.pow(12 % 10) % 10, 9); // izložilac sa 10: pogrešno
```

## Kad osnova ima zajednički činilac sa modulom

Teorema tada ne važi. Broj 7 ni na koji pozitivan stepen ne daje ostatak 1 sa modulom 1337, jer je svaki njegov stepen deljiv sa 7, a 1337 takođe.

Ipak, za neke module i takve osnove mogu da se svode. **Ako je m proizvod različitih prostih brojeva, onda za svaku osnovu a i svaki izložilac e od 1 naviše važi:**

**a na e + φ(m) ima isti ostatak kao a na e.**

Dokaz ide za svaki prost činilac p posebno:

1. Ako p ne deli a, mala Fermaova teorema kaže da a na p − 1 daje 1 sa modulom p. Broj φ(m) je umnožak od p − 1, pa i a na φ(m) daje 1. Dva stepena imaju isti ostatak sa p.
2. Ako p deli a, oba stepena su deljiva sa p, jer je e bar 1. Oba ostatka su 0.
3. Razlika dva stepena je dakle deljiva svakim prostim činiocem broja m. Pošto su oni različiti, deljiva je i njihovim proizvodom, a to je m.

Pretpostavka e ≥ 1 je u drugom koraku neophodna. Nulti stepen je uvek 1, i on se u krug ne uklapa:

```rust
fn power(a: u64, e: u64, m: u64) -> u64 {
    (0..e).fold(1 % m, |r, _| r * a % m)
}

assert_eq!(power(7, 0, 1337), 1);
assert_eq!(power(7, 1140, 1337), 574); // nije 1
assert_eq!(power(7, 2280, 1337), 574); // ali se dalje ponavlja

for a in 0..1337 {
    assert_eq!(power(a, 1, 1337), power(a, 1141, 1337));
}
```

Zato izložilac čiji je ostatak 0 ne sme da postane 0, nego φ(m).

## Kad se prost činilac ponavlja

Za m = 8 i osnovu 2 ostaci su 2, 4, 0, 0, 0… Pre nego što počne ponavljanje postoji uvod, pa ni prethodna tvrdnja ne važi: prvi stepen je 2, a peti je 0, iako je φ(8) = 4.

Za takve module postoji slabije pravilo, koje radi uvek: ako je izložilac E bar φ(m), sme da se zameni sa **E mod φ(m) + φ(m)**. Dodato φ(m) garantuje da je uvod preskočen.

```rust
fn power(a: u64, e: u64, m: u64) -> u64 {
    (0..e).fold(1 % m, |r, _| r * a % m)
}

assert_ne!(power(2, 1, 8), power(2, 5, 8));
for a in 0..8 {
    for e in 4..40 {
        assert_eq!(power(a, e, 8), power(a, e % 4 + 4, 8));
    }
}
```

## Obrnuti broj

Iz teoreme sledi i deljenje po modulu. Ako a na φ(m) daje 1, onda a na φ(m) − 1 pomnožen sa a daje 1, pa je to obrnuti broj za a. Za prost modul je to a na p − 2:

```rust
fn power(mut a: u64, mut e: u64, m: u64) -> u64 {
    let mut result = 1 % m;
    while e > 0 {
        if e & 1 == 1 {
            result = result * a % m;
        }
        a = a * a % m;
        e >>= 1;
    }
    result
}

let p = 1_000_000_007;
let inverse = power(3, p - 2, p);
assert_eq!(inverse * 3 % p, 1);
assert_eq!(300 * inverse % p, 100); // „podeljeno sa 3“
```

O tome šta je pri računanju sa ostatkom dozvoljeno govori [modularna aritmetika](pojam:modularna-aritmetika).

## Najmanji broj koraka

φ(m) je broj koraka posle kog se stepeni **sigurno** ponavljaju, ali ne mora da bude najmanji. Za 1337 je dovoljno i 570, najmanji zajednički sadržalac brojeva 6 i 190, a za pojedine osnove krug je još kraći: stepeni broja 7 se ponavljaju na svakih 10. Dužina kruga za osnovu bez zajedničkog činioca sa m uvek deli φ(m).

Kad φ nije poznato, krug može da se nađe i računanjem, dok se prvi ostatak ne vrati. To je treće rešenje istog zadatka: [krug ostataka](problem:0372#krug).

## Zamke

- **Izložilac se svodi sa φ(m), a ne sa m.**
- **Ostatak 0 se menja u φ(m)** čim osnova može da ima zajednički činilac sa modulom.
- **Ponovljen prost činilac** traži pravilo sa dodatim φ(m).
- **φ traži rastavljanje na proste činioce.** Za broj od nekoliko stotina cifara to niko ne ume brzo da uradi. Na tome počiva šifrovanje RSA: ko zna φ(m), može da dešifruje.

## Složenost

Računanje φ probnim deljenjem je O(√m). Svođenje izložioca od n cifara je O(n), a stepenovanje posle toga O(log φ(m)) množenja, bez obzira na to koliko je izložilac bio dug.
