---
title: Greatest common divisor
serbian: Najveći zajednički delilac
summary: Najveći broj koji deli oba broja; njime se razlomak, smer ili razmera skraćuju na jedan zapis.
related: kanonski-oblik, bezuova-jednakost, matematika, hes-tabela, trailing-zeros-i-count-ones, unsigned-abs, pomeranje-bitova
---
## Čemu služi

Najveći zajednički delilac (NZD, engleski *gcd*, *greatest common divisor*) dva cela broja je najveći broj koji deli oba bez ostatka. nzd(12, 18) = 6, nzd(7, 5) = 1, a nzd(0, 5) = 5, jer nula je deljiva svakim brojem.

U programima se NZD najčešće koristi za **skraćivanje**: razlomak 6/4 i 3/2 su isti broj, razmera ekrana 1920×1080 i 16×9 su ista razmera, smer (4, 2) i (2, 1) je isti smer. Kad se oba broja podele njihovim NZD, dobije se najkraći zapis, isti za sve jednakovredne. To je [kanonski oblik](pojam:kanonski-oblik), i posle njega se poredi običnom jednakošću ili ključem u [heš mapi](pojam:hes-tabela).

```niz
smer ka tački | 4,2 -> {2,1}:nzd=2
drugi smer | 6,3 -> {2,1}:nzd=3
suprotan smer | -2,-1 -> {2,1}:znak
```

## Euklidov algoritam

Zajednički delilac brojeva a i b deli i njihovu razliku, pa i ostatak a mod b. Zato je nzd(a, b) = nzd(b, a mod b), a kad drugi broj postane nula, prvi je odgovor:

```rust
fn gcd(a: u32, b: u32) -> u32 {
    if b == 0 { a } else { gcd(b, a % b) }
}

assert_eq!(gcd(12, 18), 6);
assert_eq!(gcd(1920, 1080), 120); // 1920×1080 je 16:9
assert_eq!(gcd(0, 5), 5);
assert_eq!(gcd(17, 5), 1);
```

Koraka ima malo: posle dva koraka veći broj je bar dvaput manji, pa je broj koraka O(log min(a, b)). Za brojeve do 2 · 10⁴ najviše oko 20.

## Binarni postupak (Stein)

Deljenje je najsporija celobrojna operacija na procesoru. Binarni postupak ga izbegava: zajednički činioci 2 se izdvoje brojanjem nula na kraju ([trailing_zeros](pojam:trailing-zeros-i-count-ones)), a dalje se koristi nzd(a, b) = nzd(a, b − a) za neparne a ≤ b.

```rust
fn gcd(mut a: u32, mut b: u32) -> u32 {
    if a == 0 || b == 0 {
        return a | b;
    }
    let shift = (a | b).trailing_zeros(); // zajedničke dvojke
    a >>= a.trailing_zeros();
    loop {
        b >>= b.trailing_zeros(); // b je sada neparan
        if a > b {
            std::mem::swap(&mut a, &mut b);
        }
        b -= a; // razlika dva neparna je parna
        if b == 0 {
            return a << shift;
        }
    }
}

assert_eq!(gcd(12, 18), 6);
assert_eq!(gcd(1920, 1080), 120);
assert_eq!(gcd(0, 5), 5);
assert_eq!(gcd(1 << 20, 3 << 18), 1 << 18);
```

Oba postupka su O(log C) koraka; binarni ima jeftiniji korak, ali grananje u svakom koraku procesor teško predviđa. Koji je brži zavisi od procesora; meri se.

## Skraćivanje sa znakom

Za ključ nije dovoljno samo deliti: (2, 1) i (−2, −1) su ista prava, a (1, −2) i (−1, 2) isti razlomak. Posle deljenja se dogovori znak, na primer: prvi broj pozitivan, a ako je nula, drugi pozitivan.

```rust
fn gcd(a: i32, b: i32) -> i32 {
    if b == 0 { a.abs() } else { gcd(b, a % b) }
}
fn canonical(dx: i32, dy: i32) -> (i32, i32) {
    let g = gcd(dx, dy);
    let (x, y) = (dx / g, dy / g);
    if x < 0 || (x == 0 && y < 0) { (-x, -y) } else { (x, y) }
}

assert_eq!(canonical(4, 2), (2, 1));
assert_eq!(canonical(-6, -3), (2, 1));
assert_eq!(canonical(0, -7), (0, 1)); // uspravna prava
assert_eq!(canonical(-5, 0), (1, 0)); // vodoravna
```

## Kada ne pomaže

- **Kad se samo poredi par sa parom.** Da li su a/b i c/d isti broj, proverava se unakrsnim množenjem, a·d == b·c, bez ikakvog NZD. NZD treba tek kad zapis mora da bude ključ (mapa, skup, grupisanje).
- **Kad se može urediti.** Umesto ključa, parovi se urede poređenjem unakrsnih proizvoda, pa su jednaki susedni. U zadatku [Max Points on a Line](problem:0149#uredjivanje) je to brže od NZD i mape.
- **Za `f64`.** NZD postoji samo za cele brojeve. Razlomak u `f64` se ne može tačno skratiti.

## Zamke

- nzd(0, 0) je 0, i deljenje njime prekida program. Kod smera između dve tačke to znači iste tačke; proveri da ih ne može biti.
- `i32::MIN.abs()` se preliva. `unsigned_abs` daje `u32` bez prelivanja.
- Proizvodi pri unakrsnom poređenju lako izađu iz `i32`: za brojeve do 10⁵ treba `i64`.

Na delu: [Max Points on a Line](problem:0149#nzd_mapa), gde skraćen smer postaje ključ heš mape.

U zadatku [Rotate Array](problem:0189#blokovi) se pojavljuje i bez računanja: od dužeg dela se oduzima kraći, baš kao u Euklidovom algoritmu, a broj [krugova](problem:0189#krugovi) kod pomeranja za k je nzd(n, k).

Da li se od dva koraka može sastaviti treći, odlučuje upravo ovaj delilac. To tvrdi [Bezuova jednakost](pojam:bezuova-jednakost), a na delu se vidi u zadatku [Water and Jug Problem](problem:0365#delilac).

Stranica [Euclidean algorithm](celina:algorithms/euclid) prikazuje oba postupka kao popločavanje poda kvadratima, i meri kada binarni zaista pobeđuje ostatak.
