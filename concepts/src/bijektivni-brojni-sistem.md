---
title: Bijective numeration
serbian: Bijektivni brojni sistem
summary: Pozicioni zapis bez cifre nula: cifre su od 1 do k. Tako se pišu nazivi kolona u tabelama (A, Z, AA) i oznake a, b, ..., z, aa.
related: cifra-po-cifra, faktorijelni-brojni-sistem, binarni-zapis, matematika
---
## Šta je

U običnom sistemu sa osnovom 10 cifre su od 0 do 9, a mesta vrede 1, 10, 100... U **bijektivnom** sistemu sa osnovom k mesta vrede isto (1, k, k², ...), ali su cifre od **1 do k**. Nule nema.

Nazivi kolona u tabelama su upravo to, sa k = 26: A vredi 1, B vredi 2, ..., Z vredi 26.

```niz
vrednost mesta | 26²=676 26¹=26 26⁰=1
cifra          | [A=1] [B=2] [C=3]
```

ABC = 1 · 676 + 2 · 26 + 3 · 1 = 731.

Reč „bijektivni“ znači da je veza između pozitivnih brojeva i zapisa jedan na jedan: svaki broj od 1 naviše ima tačno jedan zapis, i svaki niz cifara od 1 do k je zapis tačno jednog broja. U običnom sistemu to ne važi, jer `7`, `07` i `007` označavaju isti broj.

## Kako izgleda brojanje

```niz
desetični    | 8 9 [10] 11
bijektivni 26 | Y Z [AA] AB
```

Posle najveće cifre ne dolazi „jedan i nula“, nego **dve najmanje cifre**: posle Z ide AA, posle ZZ ide AAA. Zato je zapis od dva slova uvek veći od zapisa od jednog, a vodeća cifra nikad ne može da se izostavi.

Koliko ima zapisa po dužini? Od jednog slova 26, od dva 26², od tri 26³. Svaki zapis dužine d je veći od svih kraćih, pa ih ima tačno onoliko koliko i brojeva u tom opsegu:

```rust
// poslednja kolona sa d slova: 26 + 26² + ... + 26^d
let last = |d: u32| (1..=d).map(|i| 26_u64.pow(i)).sum::<u64>();
assert_eq!(last(1), 26); // Z
assert_eq!(last(2), 702); // ZZ
assert_eq!(last(3), 18_278); // ZZZ
```

## Iz zapisa u broj

Isto kao u bilo kom pozicionom sistemu: vrednost puta osnova plus nova cifra, [cifru po cifru](pojam:cifra-po-cifra).

```rust
fn value(title: &str) -> u64 {
    title.bytes().fold(0, |n, b| n * 26 + u64::from(b - b'A' + 1))
}

assert_eq!(value("A"), 1);
assert_eq!(value("Z"), 26);
assert_eq!(value("AA"), 27);
assert_eq!(value("ABC"), 731);
```

Jedina razlika je `+ 1`: slovo A je cifra 1, ne 0. Korak po korak, i zašto međurezultat nikad ne pređe odgovor: [Excel Sheet Column Number](problem:0171#horner). Isti zbir, sabran zdesna po težinama mesta, je u [drugom rešenju](problem:0171#tezine).

## Iz broja u zapis

Obično se cifre dobijaju ostacima pri deljenju. Ovde ostatak `n % 26` ide od 0 do 25, a cifre od 1 do 26. Rešenje je da se **pre** deljenja oduzme jedan:

```rust
fn title(mut n: u64) -> String {
    let mut out = Vec::new();
    while n > 0 {
        n -= 1; // cifra 1..=26 postaje ostatak 0..=25
        out.push(b'A' + (n % 26) as u8);
        n /= 26;
    }
    out.reverse();
    String::from_utf8(out).unwrap()
}

assert_eq!(title(26), "Z");
assert_eq!(title(27), "AA");
assert_eq!(title(702), "ZZ");
assert_eq!(title(2_147_483_647), "FXSHRXW");
```

Zašto je to tačno: neka poslednja cifra vredi c (od 1 do 26), a ostale cifre zajedno vrede r. Tada je n = 26 · r + c, pa je n − 1 = 26 · r + (c − 1). Pošto je c − 1 od 0 do 25, to je baš ostatak pri deljenju sa 26, a r je količnik. Dakle ostatak je poslednja cifra umanjena za jedan, a količnik je broj koji opisuju ostale cifre. Na delu: [Excel Sheet Column Title](problem:0168#oduzmi_jedan).

Drugi put do istog rezultata: prvo se odredi dužina zapisa (oduzimaju se grupe od 26, 26², ...), pa se ostatak zapiše u običnoj osnovi 26 sa tačno toliko cifara, gde je A nula. Unutar grupe iste dužine vodeće A je prava nula, jer je dužina već poznata. Vidi [prvo dužina](problem:0168#duzina).

## Gde se sreće

- **Kolone u tabelama**: Excel, LibreOffice, Google tabele.
- **Oznake spiskova**: a, b, ..., z, aa, ab (HTML `<ol type="a">`).
- **Imena koja se generišu**: kratka imena promenljivih u alatima za sažimanje koda idu a, b, ..., z, aa, ...

## Zamke

- **Obična podela.** `n % 26` za n = 26 daje 0, a slova vrednosti 0 nema. Ko to ispravi samo upisivanjem Z, a ne umanji količnik, dobije `AZ` umesto `Z`.
- **Brojanje od nule.** Ako je u programu prva kolona 0 (indeks), prvo dodaj jedan, pa tek onda pretvaraj.
- **Pretpostavka o dužini.** `ZZ` je 702, pa „dva slova“ ne znači „do 26 · 26 = 676“.
