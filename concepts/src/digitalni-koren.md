---
title: Digital root
serbian: Digitalni koren
summary: Cifra koja ostane kad se cifre broja sabiraju dok ne ostane samo jedna. Zavisi jedino od ostatka pri deljenju sa 9, pa se dobija bez ijednog sabiranja cifara.
related: modularna-aritmetika, cifra-po-cifra, simulacija, matematika, div-euclid, najveci-zajednicki-delilac
---
## Šta je

Cifre broja se saberu. Ako zbir ima više od jedne cifre, saberu se i njegove, i tako do kraja. Poslednja cifra je digitalni koren.

```niz
5978, zbir 29 | 5 9 7 8
29, zbir 11   | 2 9
11, zbir 2    | 1 1
koren         | {2}
```

Izgleda kao da se do odgovora mora doći krug po krug. Ne mora: isti broj se dobija jednim ostatkom.

## Zašto baš devet

U dekadnom zapisu cifra na mestu stotina vredi sto puta više od same sebe, a na mestu desetica deset puta. Oba ta broja su za jedan veća od broja sastavljenog od samih devetki: 100 = 99 + 1, 10 = 9 + 1. Zato je:

| Broj | Deo od devetki | Zbir cifara |
|---|---|---|
| 352 | 3 · 99 + 5 · 9 = 342 | 3 + 5 + 2 = 10 |
| 5978 | 5 · 999 + 9 · 99 + 7 · 9 = 5949 | 5 + 9 + 7 + 8 = 29 |

Deo od devetki je deljiv sa 9. Kad se umesto broja uzme zbir njegovih cifara, nestane samo taj deo, pa **ostatak pri deljenju sa 9 ostaje isti**. To važi i za sledeći krug, i za svaki posle njega. Koren je zato cifra sa istim ostatkom kao i polazni broj.

```rust
fn digit_sum(mut n: u64) -> u64 {
    let mut sum = 0;
    while n > 0 {
        sum += n % 10;
        n /= 10;
    }
    sum
}

for n in 0..100_000 {
    assert_eq!(digit_sum(n) % 9, n % 9);
}
```

Odatle i školsko pravilo: broj je deljiv sa 9 tačno kad mu je zbir cifara deljiv sa 9. Za 3 važi isto, jer 3 deli 9.

## Od ostatka do cifre

Ostataka je devet, od 0 do 8, a cifara deset. Dve cifre, 0 i 9, imaju isti ostatak. Koja od njih je koren?

Nula ne može da nastane od broja većeg od nule, jer je bar jedna njegova cifra veća od nule, pa je i zbir veći. Znači: koren nule je 0, a koren svakog drugog broja deljivog sa 9 je **9**.

```niz
broj     | 0 1 2 3 4 5 6 7 8 9 10 11 12
broj % 9 | 0 1 2 3 4 5 6 7 8 (0) 1 2 3
koren    | 0 1 2 3 4 5 6 7 8 {9} 1 2 3
```

Uslov za devetku može da se izbegne. Oduzmi 1 pre deljenja, pa ga dodaj posle:

```rust
fn root(n: i32) -> i32 {
    1 + (n - 1) % 9
}

assert_eq!(root(5978), 2);
assert_eq!(root(18), 9); // 17 % 9 = 8, pa 9
assert_eq!(root(10), 1);
assert_eq!(root(0), 0); // -1 % 9 je -1
```

Isti potez vredi za svaki krug koji se broji **od jedinice**, na primer mesece: posle dvanaestog dolazi prvi.

```rust
fn month_after(month: u32, steps: u32) -> u32 {
    1 + (month - 1 + steps) % 12
}

assert_eq!(month_after(12, 1), 1);
assert_eq!(month_after(10, 2), 12); // (10 + 2) % 12 bi dalo 0
```

## Nula i negativan ostatak

Formula za nulu radi samo zato što ostatak u Rustu zadržava znak deljenika. Tri oblika koja izgledaju isto daju tri različita ishoda:

```rust
// % zadržava znak, i rezultat je tačan
assert_eq!(1 + (0_i32 - 1) % 9, 0);

// rem_euclid nikad nije negativan, pa nula dobija 9
assert_eq!(1 + (0_i32 - 1).rem_euclid(9), 9);

// tip bez znaka uopšte ne može da oduzme
assert_eq!(0_u32.checked_sub(1), None);
```

Za tip bez znaka je sigurnije napisati uslov:

```rust
fn root(n: u64) -> u64 {
    match n {
        0 => 0,
        _ => 1 + (n - 1) % 9,
    }
}

assert_eq!(root(0), 0);
assert_eq!(root(u64::MAX), 6);
```

Razlika između dva ostatka je objašnjena na stranici [div_euclid](pojam:div-euclid).

## Kad broj ne staje ni u jedan tip

Za formulu broj mora da postoji kao vrednost. Kad stiže kao tekst od hiljadu cifara, ili deo po deo, koren se vodi usput. Čim zbir pređe 9, oduzme se 9:

```rust
fn root_of_text(digits: &str) -> u32 {
    let mut root = 0;
    for digit in digits.chars().filter_map(|c| c.to_digit(10)) {
        root += digit;
        if root > 9 {
            root -= 9; // najviše 9 + 9 = 18, pa je jednom dovoljno
        }
    }
    root
}

assert_eq!(root_of_text("5978"), 2);
assert_eq!(root_of_text(&"7".repeat(1_000)), 7);
```

Oduzimanje devetke je isto što i sabiranje cifara: broj 10 + c ima zbir cifara 1 + c. Cifra 9 zato ne menja ništa, i sme da se preskoči, osim kad je do tada zbir nula.

Oba oblika, i formula i jedan prolaz, prikazani su u zadatku [Add Digits](problem:0258#formula).

## Provera računa

Ostaci smeju da se sabiraju i množe umesto samih brojeva ([modularna aritmetika](pojam:modularna-aritmetika)). Zato se sabiranje i množenje mogu proveriti na jednocifrenim brojevima. Taj postupak se zove izbacivanje devetki.

```rust
fn root(n: u64) -> u64 {
    if n == 0 { 0 } else { 1 + (n - 1) % 9 }
}
/// Da li je a · b = c možda tačno?
fn plausible(a: u64, b: u64, c: u64) -> bool {
    root(root(a) * root(b)) == root(c)
}

assert_eq!(38 * 47, 1786);
assert!(plausible(38, 47, 1786));
assert!(!plausible(38, 47, 1796)); // jedna pogrešna cifra se vidi
assert!(plausible(38, 47, 1768)); // zamenjene cifre se ne vide
```

Neslaganje sigurno znači grešku. Slaganje ne znači da je račun tačan: zbir cifara je isti kad cifre zamene mesta, a i kad se umesto 0 napiše 9.

Baš zamena susednih cifara je česta greška pri kucanju. Zato kontrolne cifre u stvarnim brojevima, kao što su brojevi računa i knjiga, ne koriste običan zbir, nego različite težine po mestima ili drugi delilac.

## Druge osnove

U osnovi b mesto vredi stepen broja b, a on je za jedan veći od umnoška broja b − 1. Ulogu devetke zato igra b − 1. Za zapis sa šesnaest cifara je to 15, a za osmični 7.

```rust
fn root_in_base(mut n: u32, base: u32) -> u32 {
    while n >= base {
        let mut sum = 0;
        while n > 0 {
            sum += n % base;
            n /= base;
        }
        n = sum;
    }
    n
}

for n in 1..10_000 {
    assert_eq!(root_in_base(n, 16), 1 + (n - 1) % 15);
    assert_eq!(root_in_base(n, 8), 1 + (n - 1) % 7);
}
```

## Kada ne pomaže

- **Pravilo nije običan zbir.** Za kvadrate cifara veza sa ostatkom nestaje, i brojevi umeju da se vrte ukrug. Tako je u zadatku [Happy Number](problem:0202#zadatak).
- **Treba sam zbir cifara, ili broj krugova.** Ostatak govori samo gde se stiže. Brojevi 2 i 1.999.999.982 imaju isti koren, a sasvim različite zbirove.
- **Treba razlikovati brojeve.** Korena ima samo devet, i nula, pa je kao sažetak podatka beskoristan.

## Zamke

- **`n % 9` umesto korena.** Greši samo za umnoške broja 9, pa prolazi većinu primera.
- **Granica pri oduzimanju.** Uslov je `> 9`, a ne `>= 9`. Inače 9 postaje 0.
- **Nula sa tipom bez znaka.** `n - 1` tada prekida program u razvojnoj verziji.

## Složenost

Formula je **O(1)**. Prolaz kroz cifre je **O(log n)**, koliko broj ima cifara. Simulacija je takođe O(log n): posle prvog kruga ostane broj od najviše dve ili tri cifre za sve što staje u 64 bita. Izmerene razlike su u [poređenju](problem:0258#poredjenje).
