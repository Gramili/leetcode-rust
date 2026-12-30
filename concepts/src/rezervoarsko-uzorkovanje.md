---
title: Reservoir sampling
serbian: Rezervoarsko uzorkovanje
summary: Pošten slučajan uzorak iz toka čija se dužina ne zna, u jednom prolazu i sa memorijom samo za uzorak.
related: slucajni-brojevi, fiser-jejtsovo-mesanje, povezana-lista, prebrojavanje, pomocni-niz, bojer-murovo-glasanje
---
## Čemu služi

Elementi stižu jedan po jedan: redovi dnevnika, poruke, čvorovi [povezane liste](pojam:povezana-lista). Treba izabrati jedan slučajan, ili k njih, tako da svi imaju istu šansu. Pri tome:

- ne zna se koliko će ih biti,
- svi ne staju u memoriju, ili se ne isplati da se čuvaju,
- prošli element ne može da se vrati.

Da se dužina zna, izabrao bi se redni broj. Ovde izbor mora da bude pošten **u svakom trenutku**, jer tok može da stane bilo kad.

## Jedno mesto

Čuva se jedan element. Kad stigne i-ti, on zameni sačuvanog sa šansom **1/i**.

```rust
/// `below(n)` daje slučajan broj od 0 do n - 1.
fn pick<T>(
    stream: impl Iterator<Item = T>,
    mut below: impl FnMut(usize) -> usize,
) -> Option<T> {
    let mut kept = None;
    for (i, item) in stream.enumerate() {
        // Prvi ulazi uvek: below(1) je nula.
        if below(i + 1) == 0 {
            kept = Some(item);
        }
    }
    kept
}

// Zadata bacanja: nula znači zamenu.
let mut throws = [0, 1, 0, 3].into_iter();
assert_eq!(pick("abcd".chars(), |_| throws.next().unwrap()), Some('c'));
assert_eq!(pick("".chars(), |_| 0), None);
```

```niz
stigao a, šansa 1 | (a) ? ? ?
stigao b, bačeno 1 | {a} [b] ? ?
stigao c, bačeno 0 | ~a ~b (c) ?
stigao d, bačeno 3 | ~a ~b {c} [d]
```

## Zašto je pošteno

Neka su posle i − 1 elemenata svi na šansi 1/(i − 1). Novi ulazi sa 1/i. Stari ostaje ako novi ne uđe, a to je (i − 1)/i. Njegova nova šansa je 1/(i − 1) · (i − 1)/i = 1/i. Imenilac se skratio, i opet su svi jednaki. Na početku je jedan element sa šansom 1, pa tvrdnja važi za svaku dužinu.

Provera bez slučajnosti: prođu se sva moguća bacanja. Za n elemenata ima ih n!, i svaki element ostane u tačno (n − 1)! njih.

```rust
let n = 5;
let all: usize = (1..=n).product();
let mut times = vec![0; n];
for code in 0..all {
    // Iz jednog broja se čita po jedno bacanje za svaki element.
    let (mut rest, mut kept) = (code, 0);
    for seen in 1..=n {
        if rest % seen == 0 {
            kept = seen - 1;
        }
        rest /= seen;
    }
    times[kept] += 1;
}
assert_eq!(times, [24; 5]); // 120 / 5
```

Isti dokaz sa stupcima, korak po korak, je u zadatku [382. Linked List Random Node](problem:0382#ista_sansa).

## Više mesta

Za uzorak od k elemenata prvih k ulazi odmah. Svaki sledeći, i-ti, ulazi sa šansom k/i i zameni slučajnog od sačuvanih. Dovoljno je jedno bacanje od 0 do i − 1: ako je manje od k, to je ujedno i mesto koje se menja. Ovo je Algoritam R.

Za veoma dug tok postoji Algoritam L, koji jednim bacanjem računa koliko elemenata redom može da se preskoči. Broj bacanja tada raste sa logaritmom dužine. Oba, sa merenjem i sa pogrešnim varijantama, su na stranici [Reservoir sampling](celina:algorithms/reservoir_sampling).

## Zamke

- **Stalna šansa.** Novčić za svaki element daje poslednjem polovinu svih izbora, a prvom skoro ništa.
- **Broj viđenih za jedan manji.** Tada drugi element uvek zameni prvog, i prvi nikad ne može da bude izabran.
- **Redosled u uzorku.** Kod k mesta redosled nije slučajan: prvi element toka može da bude samo na prvom mestu. Ako je redosled važan, uzorak se na kraju [izmeša](pojam:fiser-jejtsovo-mesanje).

## Kada nije pravi izbor

Kad su podaci već u nizu, slučajan indeks je jedno čitanje, a rezervoar ceo prolaz sa bacanjem za svaki element. Kad se iz iste liste izvlači mnogo puta, isplati se da se jednom [prepiše u niz](problem:0382#niz). Rezervoar je za slučaj kad to ne može.
