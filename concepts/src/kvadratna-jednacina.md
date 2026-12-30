---
title: Quadratic equation
serbian: Kvadratna jednačina
summary: Kad se znaju zbir i proizvod dva broja, sami brojevi se dobijaju jednim korenom, bez isprobavanja.
related: matematika, njutnova-metoda, gausov-zbir, probno-deljenje, f64, trazenje-dopune, dva-pokazivaca
---
## Čemu služi

Dva nepoznata broja a i b imaju zbir s i proizvod p. Koji su to brojevi? Može da se isproba svako a od 1 do s i proveri da li je a · (s − a) = p. Kvadratna jednačina daje isti odgovor u nekoliko operacija, ma koliki s bio.

U zadacima se retko pojavi napisana kao jednačina. Prepoznaje se po tome što su poznata **dva podatka o dva broja**, i jedan od njih je proizvod ili kvadrat.

## Kako radi

Posmatraj (a − b)². Kad se izmnoži, to je a² − 2ab + b², dakle (a + b)² − 4ab. Desna strana sadrži samo zbir i proizvod:

**(a − b)² = s² − 4p**

Broj s² − 4p se zove diskriminanta. Njen koren je razlika r dva tražena broja. Iz zbira i razlike se brojevi dobijaju odmah: manji je (s − r) / 2, a veći (s + r) / 2.

```niz
zbir 10, proizvod 9 | 10·10 -> 100 -> 100-36 -> [64]
koren, dakle razlika | {8}
brojevi | (10-8)/2 -> {1} _ (10+8)/2 -> {9}
```

To je isto što i rešenje jednačine x² − s · x + p = 0. Oba broja je zadovoljavaju, jer je x² − s · x + p = (x − a)(x − b).

## Kad traženi brojevi moraju da budu celi

Diskriminanta tada odlučuje o svemu, i to bez računanja samih brojeva:

- **negativna**: takvi brojevi ne postoje. Za zadat zbir je proizvod najveći kad su brojevi jednaki, i iznosi s² / 4; traženi je veći od toga.
- **pozitivna, ali nije potpun kvadrat**: brojevi postoje, ali nisu celi.
- **potpun kvadrat**: brojevi su celi.

U trećem slučaju deljenje sa 2 je uvek bez ostatka. Brojevi s² i s² − 4p se razlikuju za paran broj, pa su s i r oba parna ili oba neparna, i zato su s − r i s + r parni.

```rust
/// Dva cela broja sa datim zbirom i proizvodom, manji pa veći.
fn split(sum: i64, product: i64) -> Option<(i64, i64)> {
    let square = sum * sum - 4 * product;
    if square < 0 {
        return None;
    }
    let root = (square as f64).sqrt() as i64;
    (root * root == square).then_some(((sum - root) / 2, (sum + root) / 2))
}

assert_eq!(split(10, 9), Some((1, 9)));
assert_eq!(split(12, 36), Some((6, 6))); // isti brojevi, razlika 0
assert_eq!(split(9, 19), None); // 81 - 76 = 5 nije kvadrat
assert_eq!(split(3, 5), None); // 9 - 20 je negativno
assert_eq!(split(1, -6), Some((-2, 3)));
```

Provera svih malih slučajeva protiv isprobavanja:

```rust
# fn split(sum: i64, product: i64) -> Option<(i64, i64)> {
#     let square = sum * sum - 4 * product;
#     if square < 0 {
#         return None;
#     }
#     let root = (square as f64).sqrt() as i64;
#     (root * root == square).then_some(((sum - root) / 2, (sum + root) / 2))
# }
for sum in 0..60 {
    for product in 0..1_000 {
        let tried = (0..=sum / 2).find(|a| a * (sum - a) == product);
        assert_eq!(split(sum, product), tried.map(|a| (a, sum - a)));
    }
}
```

## Gde se vidi

**Dva činioca blizu zadate granice.** U zadatku [Largest Palindrome Product](problem:0479#delovi_koji_fale) se traže dva činioca palindroma. Umesto njih se gleda koliko svakom fali do 10ⁿ. Zbir ta dva manjka se čita iz gornje polovine palindroma, a proizvod iz donje. Tako jedna diskriminanta zameni hiljade [probnih deljenja](pojam:probno-deljenje).

**Broj koji nedostaje i broj viška.** Ako se u nizu od 1 do n jedan broj pojavio dvaput, a jedan nedostaje, zbir i zbir kvadrata daju dve jednačine o ta dva broja. Tamo je dovoljna i linearna: razlika kvadrata podeljena razlikom daje zbir.

**Koliko punih redova staje.** Uslov k · (k + 1) / 2 ≤ m je kvadratna nejednačina po k. Vidi [Arithmetic series](pojam:gausov-zbir) i zadatak [Arranging Coins](problem:0441#formula).

## Zamka: koren u f64

`sqrt` nad [f64](pojam:f64) zaokružuje. Kad je broj potpun kvadrat i manji od 2⁵³, koren je tačan, jer se i broj i njegov koren zapisuju bez gubitka. Zato je provera `root * root == square` nad celim brojevima pouzdana do te granice. Iznad nje već pretvaranje u `f64` može da izgubi poslednju cifru:

```rust
let big = (1_i64 << 53) + 1;
assert_eq!(big as f64 as i64, big - 1);
```

Tada koren treba popraviti za jedan gore ili dole, ili ga tražiti celim brojevima, [Njutnovom metodom](pojam:njutnova-metoda).

## Zamka: prelivanje

Kvadrat zbira naraste brže od svega ostalog. Za s od 50.000 već ne staje u `i32`:

```rust
assert_eq!(50_000_i32.checked_mul(50_000), None);
assert_eq!(50_000_i64.pow(2), 2_500_000_000);
```

## Kada ne pomaže

- **Poznat je samo zbir ili samo proizvod.** Jedan podatak za dva broja nije dovoljan. Ako je poznat zbir, a brojevi su iz datog spiska, to je [traženje dopune](pojam:trazenje-dopune).
- **Brojeva je tri ili više.** Tada je jednačina višeg stepena, i lakše je jedan broj isprobati, a ostala dva dobiti ovako.
