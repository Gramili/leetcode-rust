---
title: Bezout's identity
serbian: Bezuova jednakost
summary: Najveći zajednički delilac dva broja uvek može da se napiše kao zbir njihovih umnožaka, a tako se dobijaju tačno umnošci tog delioca.
related: najveci-zajednicki-delilac, modularna-aritmetika, matematika, ciklus-i-korak, div-euclid
---
## Tvrdnja

Za svaka dva cela broja a i b postoje celi brojevi p i q za koje važi

**p · a + q · b = nzd(a, b)**

gde je nzd [najveći zajednički delilac](pojam:najveci-zajednicki-delilac). Brojevi p i q smeju da budu negativni, i obično jedan jeste. Na primer, nzd(3, 5) = 1, a 2 · 3 − 1 · 5 = 1.

Iz toga sledi i jača tvrdnja, koja se u zadacima češće koristi: **zbir p · a + q · b može da bude tačno onaj broj koji je deljiv sa nzd(a, b), i nijedan drugi.**

```niz
umnošci 3 i 5, delilac 1   | {0} {1} {2} {3} {4} {5} {6} {7} {8}
umnošci 4 i 6, delilac 2   | {0} ~1 {2} ~3 {4} ~5 {6} ~7 {8}
umnošci 6 i 9, delilac 3   | {0} ~1 ~2 {3} ~4 ~5 {6} ~7 ~8
```

Jednakost nosi ime po francuskom matematičaru Etjenu Bezuu (Étienne Bézout).

## Čemu služi

- **Šta se od dva koraka može sastaviti.** Tačka se pomera za a ili b napred ili nazad. Stići će tačno na umnoške njihovog zajedničkog delioca.
- **Da li jednačina a · p + b · q = c ima celobrojno rešenje.** Ima ga tačno kad nzd(a, b) deli c. To je jedno deljenje umesto pretrage.
- **Deljenje po modulu.** Kad je nzd(a, m) = 1, broj p iz p · a + q · m = 1 je obrnuti broj za a po modulu m: p · a daje ostatak 1. Na tome počivaju mnogi postupci u šifrovanju i u računanju sa velikim brojevima. Vidi [modularnu aritmetiku](pojam:modularna-aritmetika).

## Zašto je tačno

Dva smera se dokazuju posebno.

**Nijedan drugi broj ne može.** Neka d deli i a i b. Tada d deli svaki umnožak broja a i svaki umnožak broja b, pa i njihov zbir. Zbir zato mora da bude deljiv svakim zajedničkim deliocem, i najvećim.

**Najveći zajednički delilac može.** Od svih zbirova p · a + q · b koji su veći od nule neka je s najmanji. Podeli a sa s i pogledaj ostatak. Ostatak je a minus neki umnožak broja s, pa je i on zbir istog oblika, a manji je od s. Najmanji pozitivan je već s, pa ostatak mora da bude 0. Dakle, s deli a. Na isti način s deli i b, pa je s zajednički delilac. Pošto najveći zajednički delilac deli s, a s nije veći od njega, to su isti broj.

Umnošci delioca se tada dobijaju množenjem: ako je p · a + q · b = d, onda je (k · p) · a + (k · q) · b = k · d.

## Kako se nalaze p i q

Prošireni Euklidov algoritam računa delilac kao i običan, a uz to na povratku iz rekurzije sastavlja p i q. Ako za manji par važi p · b + q · (a mod b) = d, zameni a mod b sa a − (a / b) · b i sredi:

**q · a + (p − (a / b) · q) · b = d**

```rust
/// Vraća (d, p, q) tako da je p * a + q * b == d.
fn extended_gcd(a: i64, b: i64) -> (i64, i64, i64) {
    if b == 0 {
        return (a, 1, 0); // 1 * a + 0 * 0 = a
    }
    let (d, p, q) = extended_gcd(b, a % b);
    (d, q, p - a / b * q)
}

let (d, p, q) = extended_gcd(3, 5);
assert_eq!((d, p, q), (1, 2, -1)); // 2 · 3 − 1 · 5 = 1

let (d, p, q) = extended_gcd(240, 46);
assert_eq!(d, 2);
assert_eq!(p * 240 + q * 46, 2);
```

Koraka ima koliko i kod običnog algoritma, O(log min(a, b)).

Obrnuti broj po modulu je odatle jedan red. `rem_euclid` negativno p prebaci u raspon od 0 do m − 1:

```rust
fn extended_gcd(a: i64, b: i64) -> (i64, i64, i64) {
    if b == 0 {
        return (a, 1, 0);
    }
    let (d, p, q) = extended_gcd(b, a % b);
    (d, q, p - a / b * q)
}
/// Broj koji pomnožen sa a daje ostatak 1 pri deljenju sa m.
fn inverse(a: i64, m: i64) -> Option<i64> {
    let (d, p, _) = extended_gcd(a, m);
    (d == 1).then(|| p.rem_euclid(m))
}

assert_eq!(inverse(3, 7), Some(5)); // 3 · 5 = 15 = 2 · 7 + 1
assert_eq!(inverse(4, 6), None); // zajednički delilac je 2
```

## Rešenja ima beskonačno mnogo

Ako su p i q jedno rešenje, dobro je i p + b / d, q − a / d: prvi zbir poraste za a · b / d, a drugi se za toliko smanji. Zato se uvek može izabrati rešenje u kom je p nenegativno, ili ono sa najmanjim p.

```niz
2 · 3 − 1 · 5   | {1}
7 · 3 − 4 · 5   | {1}
12 · 3 − 7 · 5  | {1}
```

To je važno kad brojevi znače nešto stvarno, kao broj punjenja i broj pražnjenja, i ne smeju da budu negativni.

## Na delu

U zadatku [Water and Jug Problem](problem:0365#delilac) se dva suda pune i prazne. Punjenje dodaje x ili y, pražnjenje ih oduzima, pa su moguće samo količine deljive sa nzd(x, y). Da su sve one i dostižne, bez prelivanja preko ivice, vidi se iz [presipanja u jednom smeru](problem:0365#jedan_smer): to je hod [stalnim korakom po krugu](pojam:ciklus-i-korak).

## Kada ne pomaže

- **Kad su dozvoljeni samo pozitivni umnošci.** Od novčića 3 i 5 se ne može sastaviti 7, iako je delilac 1, jer bi jedan morao da se oduzme. To je problem kusura, i rešava se tabelom; vidi [problem ranca](pojam:problem-ranca). Za dva broja bez zajedničkog delioca važi samo da je a · b − a − b najveći iznos koji ne može.
- **Kad se traži najmanje koraka.** Jednakost kaže da rešenje postoji, a ne koje je najkraće. Za to služi [pretraga u širinu](pojam:pretraga-u-sirinu).
- **Kad postoje i druge granice.** Uslov deljivosti važi samo za zbir. Ako količina mora i da stane u sud, to se proverava posebno.

## Zamke

- nzd(0, 0) je 0, pa provera deljivosti `c % d` prekida program. Slučaj a = b = 0 mora da se izdvoji: tada je moguć samo zbir 0.
- Proizvod k · p ume da bude mnogo veći od samih brojeva. Kad se rešenje množi da bi se dobio traženi zbir, računaj u širem tipu.
- Za negativne a i b operator `%` u Rustu daje ostatak sa znakom deljenika, pa i d može da ispadne negativan. Računaj sa apsolutnim vrednostima, a znak vrati na kraju.
