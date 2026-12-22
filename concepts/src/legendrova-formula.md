---
title: Legendre's formula
serbian: Ležandrova formula
summary: Koliko puta prost broj p deli n!, kao zbir n/p + n/p² + n/p³ + ..., bez računanja samog n!.
related: faktorijel, matematika, cifra-po-cifra, binomni-koeficijenti, trailing-zeros-i-count-ones, sito, cetiri-kvadrata
---
## Ideja

Faktorijel raste toliko brzo da se skoro nikad ne isplati izračunati ga. Ali mnoga pitanja o njemu ne traže sam broj, nego samo **koliko puta se deli** nekim prostim brojem. Koliko nula ima na kraju? Da li je binomni koeficijent paran? Na to odgovara zbir od nekoliko deljenja:

`broj činilaca p u n! = n/p + n/p² + n/p³ + ...`

Svako deljenje je celobrojno, sa odbacivanjem ostatka. Zbir se završava sam, čim stepen broja p pređe n.

```niz
n = 25, p = 5        | 25/5={5} 25/25={1} 25/125=0
n = 100, p = 5       | 100/5={20} 100/25={4} 100/125=0
```

U 25! ima dakle 6 petica, a u 100! ih ima 24.

Isto ime nosi i Ležandrova teorema o tri kvadrata, koja sa ovim nema veze. Ona je na stranici [Lagranžova teorema o četiri kvadrata](pojam:cetiri-kvadrata).

## Zašto je tačno

n! je proizvod 1 · 2 · ... · n, pa se petice iz činilaca sabiraju. Evo koliko ih krije svaki umnožak broja 5 do 50:

```niz
umnožak | 5 10 15 20 [25] 30 35 40 45 [50]
petica  | 1 1 1 1 {2} 1 1 1 1 {2}
```

Donji red može da se sabere na dva načina. Prvi je broj po broj: 1 + 1 + 1 + 1 + 2 + ... Drugi je **po slojevima**:

- bar jednu peticu imaju svi umnošci broja 5, a njih je 50/5 = 10;
- bar dve imaju samo umnošci broja 25, a njih je 50/25 = 2;
- bar tri imaju umnošci broja 125, a njih do 50 nema.

Broj koji krije tačno k petica nalazi se u prvih k slojeva i ni u jednom više, pa je izbrojan tačno k puta. Zato je 10 + 2 = 12 isto što i zbir donjeg reda.

Umnožaka broja d među brojevima od 1 do n ima tačno ⌊n/d⌋, jer su to d, 2d, 3d... Zbog toga ceo sloj staje u jedno deljenje.

Da je p prost broj, bitno je: prost činilac proizvoda mora da potiče iz nekog od činilaca. Za složen broj to ne važi. Proizvod 4 · 25 = 100 je dvaput deljiv sa 10, a ni 4 ni 25 nisu nijednom.

## U kodu

Umesto da se računaju sve veći stepeni, deli se prethodni rezultat:

```rust
/// Koliko puta prost broj `p` deli n!.
fn factor_count(mut n: u64, p: u64) -> u64 {
    let mut count = 0;
    while n > 0 {
        n /= p;
        count += n;
    }
    count
}

assert_eq!(factor_count(25, 5), 6);
assert_eq!(factor_count(100, 5), 24);
assert_eq!(factor_count(100, 2), 97);
assert_eq!(factor_count(0, 5), 0); // 0! je 1
```

To je dozvoljeno jer je ⌊⌊n/5⌋/5⌋ = ⌊n/25⌋, iako se usput odbacuje ostatak. Drugi sloj je svaki peti član prvog, pa je dovoljno prebrojati svaki peti. Isti način rada, deli i gledaj šta ostaje, je i [cifra po cifra](pojam:cifra-po-cifra).

## Nule na kraju

Nula na kraju dekadnog zapisa traži činilac 10 = 2 · 5. Nula zato ima koliko i parova dvojke i petice, dakle manji od dva zbira. Svaki sloj dvojki je bar dugačak koliko i isti sloj petica, jer je n/2ᵏ ≥ n/5ᵏ, pa petice uvek odlučuju.

```rust
fn factor_count(n: u64, p: u64) -> u64 {
    if n == 0 { 0 } else { n / p + factor_count(n / p, p) }
}

// 20! staje u u64, pa formula može da se uporedi sa pravim brojem
let product: u64 = (1..=20).product();
let text = product.to_string();
let zeros = text.len() - text.trim_end_matches('0').len();
assert_eq!(product, 2_432_902_008_176_640_000);
assert_eq!(zeros as u64, factor_count(20, 5));
```

Na delu, sloj po sloj: [Factorial Trailing Zeroes](problem:0172#deljenje). Ista slika sabrana kolonu po kolonu je u [drugom rešenju](problem:0172#broj_po_broj), a [prvo](problem:0172#proizvod) stvarno izračuna ceo broj.

## Složena osnova

U osnovi 12 nula na kraju traži 12 = 2 · 2 · 3, dakle dve dvojke i jednu trojku. Tada se za svaki prost činilac pita koliko celih kompleta ima, pa se uzme najmanje:

```rust
fn factor_count(n: u64, p: u64) -> u64 {
    if n == 0 { 0 } else { n / p + factor_count(n / p, p) }
}

// 10! = 3.628.800, što je u osnovi 12 zapis 1270000
let zeros = (factor_count(10, 2) / 2).min(factor_count(10, 3));
assert_eq!(zeros, 4);
assert_eq!(3_628_800 % 12_u32.pow(4), 0);
assert_ne!(3_628_800 % 12_u32.pow(5), 0);
```

Ovde nije unapred jasno ko odlučuje: za 10! dvojki ima 8, pa daju 4 para, a trojki ima isto 4.

## Gde se još koristi

- **Deljivost binomnih koeficijenata.** [Binomni koeficijent](pojam:binomni-koeficijenti) je n! / (k! · (n − k)!), pa se broj činilaca p dobija oduzimanjem tri takva zbira, a nijedan faktorijel se ne računa.
- **Rastavljanje n! na proste činioce.** [Sito](pojam:sito) da sve proste brojeve do n, a formula stepen svakog od njih.
- **Računanje ostatka.** Kad n! treba podeliti sa p i tek onda gledati ostatak, mora se znati koliko p treba izvaditi.

## Složenost

Svaki krug smanji n bar p puta, pa je vreme O(log n), a memorija O(1). Za n = 10.000 i p = 5 to je šest deljenja. Brojanje broj po broj bi obišlo 2.000 umnožaka.

## Kada ne pomaže

- **Proizvod nije faktorijel.** Za 15 · 40 · 250 nema slojeva pravilne dužine. Tada se iz svakog broja posebno vade činioci.
- **Traže se same cifre**, na primer poslednja cifra različita od nule. Formula kaže samo koliko nula je iza nje.

## Na šta paziti

- **Jedan sloj nije dovoljan.** `n / 5` je tačno za nule do n = 24, pa greška prođe male testove. Već 25! ima šest nula, a ne pet.
- **Razlomci.** Zbir bez zaokruživanja naniže je veći od tačnog: za 25 bi dao više od 6.
- **Stepen koji se množi.** Oblik sa `power *= 5` je isti račun, ali za veliko n `power` može da se prelije. Petlja koja deli `n` nema tu brigu.
- **Složen p.** `factor_count(n, 10)` se prevede i vrati broj, samo pogrešan: za 25 daje 2 umesto 6.

```rust
fn factor_count(n: u64, p: u64) -> u64 {
    if n == 0 { 0 } else { n / p + factor_count(n / p, p) }
}

assert_eq!(factor_count(25, 10), 2); // besmisleno: 10 nije prost
assert_eq!(factor_count(25, 5), 6);
```
