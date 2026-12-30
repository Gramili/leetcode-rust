---
title: Arithmetic series
serbian: Gausov zbir
summary: Zbir uzastopnih brojeva se dobija formulom n · (n + 1) / 2, bez petlje, jer krajevi u paru uvek daju isto.
related: geometrijski-zbir, matematika, sum-i-product, prefiksni-zbirovi, xor, checked-mul, wrapping-add, gruba-sila, kvadratna-jednacina
---
## Ideja

Koliko je 1 + 2 + ... + 100? Umesto sto sabiranja, uzmi po jedan broj sa svakog kraja: 1 + 100, 2 + 99, 3 + 98. Svaki par daje 101, jer je levi porastao za jedan, a desni opao za jedan. Parova je 50, dakle zbir je 5.050.

```niz
broj              | [1] 2 3 4 5 [6]
isto, obrnuto     | (6) 5 4 3 2 (1)
zbir po koloni    | {7} {7} {7} {7} {7} {7}
```

Kad se isti red napiše i obrnuto, svaka kolona daje n + 1, a kolona je n. To je dvaput traženi zbir, pa se deli sa 2:

**1 + 2 + ... + n = n · (n + 1) / 2**

Sa nulom na početku se ništa ne menja, jer ona ništa ne dodaje. Priča kaže da je ovo kao dečak primetio Karl Fridrih Gaus, pa otuda uobičajen naziv; formula je mnogo starija.

```rust
fn triangle(n: u64) -> u64 {
    n * (n + 1) / 2
}

assert_eq!(triangle(6), 21);
assert_eq!(triangle(100), 5_050);
assert_eq!(triangle(0), 0);
assert!((0..1_000).all(|n| triangle(n) == (1..=n).sum()));
```

## Zašto je deljenje uvek bez ostatka

Od dva uzastopna broja jedan je paran, pa je i njihov proizvod paran. Celobrojno deljenje zato ništa ne odseca, ali samo ako dođe **posle** množenja:

```rust
let n = 7_u32;
assert_eq!(n * (n + 1) / 2, 28);
assert_eq!(n / 2 * (n + 1), 24); // 7 / 2 je 3, i polovina je izgubljena
```

## Opštiji oblik

Isto važi za svaki niz sa stalnim korakom, na primer 5, 8, 11, 14. Prvi i poslednji daju isto što i drugi i pretposlednji. Zbir je zato **broj članova puta (prvi + poslednji), pa podeljeno sa 2**:

```rust
fn series(first: i64, step: i64, count: i64) -> i64 {
    let last = first + step * (count - 1);
    count * (first + last) / 2
}

assert_eq!(series(5, 3, 4), 5 + 8 + 11 + 14);
assert_eq!(series(1, 1, 100), 5_050);
assert_eq!(series(10, -2, 5), 10 + 8 + 6 + 4 + 2);
```

Poseban slučaj su neparni brojevi: 1 + 3 + 5 + … sa k članova daje k · (1 + 2k − 1) / 2, dakle tačno **k²**. Na tome počiva prvo rešenje zadatka [Valid Perfect Square](problem:0367#neparni): broj je kvadrat ako se oduzimanjem neparnih redom stigne tačno do nule.

Zbir od a do b je i razlika dva puna zbira, `triangle(b) - triangle(a - 1)`. To je isto oduzimanje kao kod [prefiksnih zbirova](pojam:prefiksni-zbirovi), samo se zbirovi ne pamte, nego računaju.

## Čemu služi u zadacima

**Provera potpunosti.** Kad se zna koji bi brojevi trebalo da budu tu, zna se i njihov zbir. Razlika prema stvarnom zbiru je ono što nedostaje. To je izabrano rešenje zadatka [Missing Number](problem:0268#zbir):

```rust
let nums = [3, 0, 5, 1, 6, 2];
let n = nums.len() as i32;
assert_eq!(n * (n + 1) / 2 - nums.iter().sum::<i32>(), 4);
```

**Brojanje parova i delova.** Niz od n članova ima n · (n + 1) / 2 neprekidnih delova: jedan dužine n, dva dužine n − 1, i tako do n dužine 1. Parova različitih mesta je n · (n − 1) / 2. Zato je [gruba sila](pojam:gruba-sila) nad svim parovima O(n²), iako unutrašnja petlja svaki put bude kraća.

**Zbir petlje koja se skraćuje.** Kad petlja u petlji uradi 1, pa 2, pa 3 koraka, ukupno je oko n² / 2. Polovina se u O zapisu ne vidi, ali se u merenju vidi.

**Obrnuto: iz zbira nazad do n.** Koliko punih redova staje u m novčića, ako k-ti red traži k? Osam zbirova i još jedan čine potpun kvadrat, 8 · T + 1 = (2k + 1)², pa se k čita iz korena. Slika i dokaz su u zadatku [Arranging Coins](problem:0441#formula):

```rust
fn full_rows(coins: i32) -> i32 {
    let odd_square = 8.0 * f64::from(coins) + 1.0;
    ((odd_square.sqrt() - 1.0) / 2.0) as i32
}

assert_eq!(full_rows(14), 4); // za peti red fali jedan
assert_eq!(full_rows(15), 5);
```

## Zamka: prelivanje

Proizvod se računa pre deljenja, pa može da ne stane i kad konačan zbir staje. U `i32` je najveći bezbedan n 46.340:

```rust
assert_eq!(46_340_i32.checked_mul(46_341), Some(2_147_441_940));
assert_eq!(46_341_i32.checked_mul(46_342), None);

// u i64 nema problema ni za najveći i32
let n = i64::from(i32::MAX);
assert!(n.checked_mul(n + 1).is_some());
```

Kad se zbir poredi sa zbirom niza, postoji i drugi put. Sabiranje i oduzimanje smeju da se preliju ako se radi sa `wrapping_add` i `wrapping_sub`, jer je razlika na kraju ipak tačna. Formulu ipak treba izračunati u većem tipu, pa tek onda skratiti, jer deljenje posle prelivanja nije tačno:

```rust
let n = 100_000_i32;
let expected = (i64::from(n) * i64::from(n + 1) / 2) as i32; // ne staje
let sum = (0..=n)
    .filter(|&x| x != 77)
    .fold(0_i32, |acc, x| acc.wrapping_add(x)); // ne staje ni ovo
assert_eq!(expected.wrapping_sub(sum), 77); // a razlika je tačna
```

## Kada ne pomaže

- **Nedostaje više od jednog broja.** Jedan zbir je jedna jednačina. Za dva broja treba još jedna, na primer zbir kvadrata, a za više je bolja tabela viđenih.
- **Ulaz nije proveren.** Ako se neki broj ponavlja, razlika je i dalje neki broj, samo pogrešan. Zbir ne ume da kaže da nešto nije u redu.
- **Brojevi nisu na stalnom razmaku.** Za 1, 2, 4, 8 važi [druga formula](pojam:geometrijski-zbir), a za proizvoljne vrednosti nema nijedne.

Ako prelivanje smeta, isti posao za jedan broj koji nedostaje radi i [XOR](pojam:xor), koji nikad ne naraste preko bitova najvećeg broja. Vidi scenu [XOR](problem:0268#xor).
