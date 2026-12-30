---
title: Modular arithmetic
serbian: Modularna aritmetika
summary: Računanje u krugu: posle poslednje vrednosti opet dolazi prva, pa se umesto broja pamti samo njegov ostatak.
related: matematika, div-euclid, ciklus-i-korak, kanonski-oblik, kotrljajuci-hes, wrapping-add, najveci-zajednicki-delilac, rotiran-niz, digitalni-koren, ojlerova-teorema
---
## Ideja

Na satu posle 23 dolazi 0. Posle nedelje dolazi ponedeljak, a iza slova z, kad se azbuka gleda kao krug, opet a. U svim tim slučajevima postoji **n mesta u krugu**, i pomeranje za n vraća na isto mesto.

Zato je od svakog broja važan samo **ostatak pri deljenju sa n**. Broj n se zove modul. Dva broja sa istim ostatkom su u krugu isto mesto: 1, 27 i −25 su sa modulom 26 jedno te isto.

```niz
broj         | -3 -2 -1 0 1 2 3 4 5 6 7
mesto, n = 4 | 1 2 3 {0} 1 2 3 {0} 1 2 3
```

Red ispod se ponavlja i levo od nule, bez prekida. Važno je da računanje u programu daje isto to, a operator `%` nad negativnim brojevima ne daje.

## Šta sme da se računa

Sabiranje, oduzimanje i množenje smeju da se skrate na ostatak u bilo kom trenutku. Krajnji ostatak je isti, bez obzira na to koliko je puta skraćeno usput.

```rust
let (a, b, c) = (1_234_567_u64, 7_654_321, 999);
let n = 97;

// skraćeno tek na kraju, i skraćeno posle svakog koraka
let once = (a * b + c) % n;
let always = ((a % n) * (b % n) % n + c % n) % n;
assert_eq!(once, always);
```

Razlog: broj je `k · n + ostatak`. Kad se dva takva saberu ili pomnože, svi članovi sa n su deljivi sa n i u ostatku nestaju. Zato međurezultat ne mora nikad da postane veliki. Na tome počiva [kotrljajući heš](pojam:kotrljajuci-hes).

Isto pravilo objašnjava zašto zbir cifara čuva ostatak pri deljenju sa 9: 10 i 1 imaju isti ostatak, pa i svaki stepen desetke. Na tome počiva [digitalni koren](pojam:digitalni-koren).

**Izložilac se ne svodi istim modulom.** Osnova stepena sme da se zameni ostatkom sa n, a izložilac ne: 2 na 4 je 16, sa modulom 3 ostatak 1, a 2 na 1 daje 2. Kojim brojem sme, kaže [Ojlerova teorema](pojam:ojlerova-teorema).

**Deljenje ne sme.** 8 i 2 imaju isti ostatak sa modulom 6, a 8 / 2 = 4 i 2 / 2 = 1 nemaju. Ni poređenje ne prolazi: od dva mesta na krugu nijedno nije „veće“.

```rust
assert_eq!(8 % 6, 2 % 6);
assert_ne!((8 / 2) % 6, (2 / 2) % 6);
```

## Razdaljina u krugu

Koliko koraka unapred ima od mesta `a` do mesta `b`? Na pravoj je to `b - a`, a u krugu isti broj sveden na ostatak:

```rust
/// Koraka unapred od a do b, u krugu od n mesta (oba su manja od n).
fn forward(a: u8, b: u8, n: u8) -> u8 {
    (b + n - a) % n
}

assert_eq!(forward(2, 5, 26), 3);
assert_eq!(forward(25, 0, 26), 1); // od z do a je jedan korak
assert_eq!(forward(0, 25, 26), 25); // a od a do z dvadeset pet
assert_eq!(forward(7, 7, 26), 0);
```

Najkraći put sme i unazad, pa je to manji od dva smera:

```rust
fn shortest(a: u32, b: u32, n: u32) -> u32 {
    let forward = (b + n - a) % n;
    forward.min(n - forward)
}

assert_eq!(shortest(23, 1, 24), 2); // od 23 h do 1 h
assert_eq!(shortest(3, 3, 24), 0);
```

U zadatku [Group Shifted Strings](problem:0249#udaljenost_od_prvog) je krug azbuka. Reči `az` i `ba` su pomerene jedna u odnosu na drugu, a to se vidi tek kad se razlika računa ukrug: 25 u oba slučaja, umesto 25 i −1.

## Pomeraj se u razlici poništi

Kad se svim članovima doda isti broj s, razlike među njima ostaju iste, jer je `(b + s) - (a + s) = b - a`. U krugu važi isto. Zato je niz razlika dobar [kanonski oblik](pojam:kanonski-oblik) za sve što je „isto do pomeraja“: reč pomerenu u azbuci, melodiju u drugom tonalitetu, raspored koji počinje drugog dana.

```rust
fn shape(tones: &[u8]) -> Vec<u8> {
    let first = tones[0];
    tones.iter().map(|t| (t + 12 - first) % 12).collect()
}

let original = [0, 4, 7]; // C, E, G
let moved = [7, 11, 2]; // G, H, D
assert_eq!(shape(&original), [0, 4, 7]);
assert_eq!(shape(&original), shape(&moved));
```

## Negativni brojevi

U matematici je ostatak uvek od 0 do n − 1. U Rustu, kao i u C-u i Javi, `%` uzima znak deljenika, pa je `-1 % 26` jednako −1, a ne 25. Dva su izlaza:

- **Broj sa znakom:** [rem_euclid](pojam:div-euclid), koji uvek vraća vrednost od 0 naviše.
- **Broj bez znaka:** dodaj n **pre** oduzimanja. Oduzimanje ispod nule bi u razvojnoj verziji prekinulo program, a u `--release` dalo ogroman broj.

```rust
assert_eq!(-1 % 26, -1);
assert_eq!((-1_i32).rem_euclid(26), 25);

let (a, b) = (1_u8, 0_u8);
assert_eq!(b.checked_sub(a), None); // samo oduzimanje ne može
assert_eq!((b + 26 - a) % 26, 25);
```

Ko ogroman broj koji ostane posle prelivanja ipak podeli sa 26, ne dobija ni prekid programa ni tačan rezultat, jer 256 nije deljivo sa 26:

```rust
assert_eq!(0_u8.wrapping_sub(1) % 26, 21); // treba 25
assert_eq!(0_u8.wrapping_sub(1) % 16, 15); // 256 jeste deljivo sa 16
```

## Ostatak kao brza provera

Ostatak proizvoda zavisi samo od ostataka činilaca. Broj 4 pri deljenju sa 3 daje 1, pa ga daje i svaki stepen četvorke, a dvostruki stepen daje 2:

```rust
assert!((0..15).all(|x| 4_i32.pow(x) % 3 == 1));
assert!((0..15).all(|x| 2 * 4_i32.pow(x) % 3 == 2));
```

Tako se u zadatku [Power of Four](problem:0342#ostatak) među stepenima dvojke prepoznaju stepeni četvorke. Obrnuto ne važi: i 7 daje ostatak 1, a nije stepen. Ostatak može sigurno da odbaci broj, ali sam ne može da ga potvrdi.

## Kretanje ukrug kroz niz

Mesta u nizu od n članova čine krug kad se posle poslednjeg nastavlja od prvog: red u krugu, smenjivanje dežurnih, kružni bafer.

```rust
let days = ["pon", "uto", "sre", "čet", "pet", "sub", "ned"];
let n = days.len();
let today = 5;

assert_eq!(days[(today + 3) % n], "uto"); // tri dana posle subote
assert_eq!(days[(today + n - 6) % n], "ned"); // šest dana pre nje
assert_eq!(days[(today + 100) % n], "pon"); // sto dana posle nje
```

Kad se stalno skače za isti broj mesta, obiđe se ceo krug samo ako korak i n nemaju zajedničkog delioca. O tome govori [Ciklus i korak](pojam:ciklus-i-korak).

## Računar već radi po modulu

Tip `u8` ima 256 vrednosti, i [wrapping_add](pojam:wrapping-add) posle 255 nastavlja od 0. To je računanje sa modulom 256, a za `u32` sa modulom 2³². Zato proizvod koji se usput prelio ima tačan ostatak, i ako pravi rezultat staje u tip, tačan je i ceo. To koristi zadatak [Product of Array Except Self](problem:0238#zadatak).

## Zamke

- **`%` nad negativnim brojem.** Daje negativan ostatak, pa ne može da bude ni indeks ni ključ u mapi.
- **Redosled oduzimanja i dodavanja.** Za tipove bez znaka `b - a + n` puca, a `b + n - a` ne.
- **Jedno dodavanje nije uvek dovoljno.** `(b + n - a) % n` važi kad je a najviše b + n. Ako pomeraj može da bude proizvoljno velik, prvo ga skrati: `(b + n - a % n) % n`.
- **Modul nula.** Ostatak pri deljenju nulom prekida program. Kod praznog niza je n = 0, pa taj slučaj ide pre računanja.
- **Prelivanje pre skraćivanja.** Proizvod dva broja manja od n može da bude skoro n². Ako n nije malo, množi se u širem tipu.

## Složenost

Svaka operacija je O(1). Deljenje je ipak među sporijim naredbama procesora. Kad je modul stalan, kao 26, kompajler ga zameni množenjem. Kad je stepen dvojke, ostatak je samo nekoliko najnižih bitova, i zato kružni baferi često imaju takvu dužinu.
