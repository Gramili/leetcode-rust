---
title: Cross product
serbian: Vektorski proizvod
summary: Dva množenja i jedno oduzimanje kažu da li se skreće levo, desno ili ide pravo, bez uglova i bez deljenja.
related: konveksni-omotac, matematika, sort-by, najveci-zajednicki-delilac, i64-from
---
## Čemu služi

Mnoga pitanja o tačkama u ravni svode se na jedno: **sa koje strane?** Da li put skreće ulevo ili udesno, da li je tačka iznad ili ispod prave, da li su tri tačke na istoj pravoj. Za sva ta pitanja je dovoljan isti kratak račun nad celim brojevima.

Vektor je pomeraj od jedne tačke do druge: od a = (1, 1) do b = (4, 2) vektor je (3, 1). Za dva vektora u = (x₁, y₁) i v = (x₂, y₂) vektorski proizvod u ravni je broj

**u × v = x₁ · y₂ − y₁ · x₂**

Važan je pre svega njegov znak:

| znak | značenje, kad y raste nagore |
|---|---|
| pozitivan | v je okrenut ulevo od u |
| negativan | v je okrenut udesno od u |
| nula | isti ili suprotan pravac |

```rust
type Point = (i64, i64);

/// Pozitivno: put a → b → c skreće ulevo. Negativno: udesno. Nula: pravo.
fn turn(a: Point, b: Point, c: Point) -> i64 {
    (b.0 - a.0) * (c.1 - b.1) - (b.1 - a.1) * (c.0 - b.0)
}

assert!(turn((0, 0), (2, 0), (3, 1)) > 0); // ulevo
assert!(turn((0, 0), (2, 0), (3, -1)) < 0); // udesno
assert_eq!(turn((0, 0), (2, 0), (5, 0)), 0); // pravo
assert_eq!(turn((0, 0), (2, 0), (1, 0)), 0); // nazad: i to je nula
```

Poslednji red je važan: nula znači samo da su tačke na istoj pravoj. Da li se ide dalje ili se vraća, znak ne kaže.

## Zašto radi

Proizvod je **površina** paralelograma koji razapinju dva vektora, sa znakom. Neka je u = (3, 0), dakle duž vodoravne ose. Tada je u × v = 3 · y₂: osnova puta visina. Ako v ide nagore, visina je pozitivna, a ako ide nadole, negativna. Kad se oba vektora zajedno okrenu za isti ugao, površina se ne menja, pa isto važi i u svakom drugom položaju.

Trougao sa temenima a, b i c je polovina tog paralelograma. Zato je apsolutna vrednost proizvoda tačno **dvostruka površina trougla**, a ona je nula kad su tačke na istoj pravoj.

```rust
fn double_area(a: (i64, i64), b: (i64, i64), c: (i64, i64)) -> i64 {
    ((b.0 - a.0) * (c.1 - a.1) - (b.1 - a.1) * (c.0 - a.0)).abs()
}
// Osnova 4, visina 3: površina 6, dvostruka 12.
assert_eq!(double_area((0, 0), (4, 0), (1, 3)), 12);
```

## Zašto ne nagib ili ugao

Nagib je količnik (y₂ − y₁) / (x₂ − x₁). Uspravna prava tada deli nulom, a deljenje celih brojeva odbacuje ostatak. Ugao traži `atan2` i `f64`, dakle zaokruživanje. Vektorski proizvod je isto poređenje posle množenja sa oba imenioca: samo celi brojevi, tačno, i bez posebnog slučaja.

```rust
// Nagibi 1/3 i 2/7 su različiti, a celobrojno deljenje oba svede na 0.
assert_eq!(1 / 3, 2 / 7);
assert_ne!(1 * 7 - 3 * 2, 0);
```

## Gde se koristi

- **Konveksnost.** U zadatku [Convex Polygon](problem:0469#skretanja) se znak gleda u svakom temenu. Ako ima i levih i desnih skretanja, poligon ima udubljenje.
- **Strana prave.** U [istom zadatku](problem:0469#stranice), sporije rešenje za svaku stranicu pita sa koje je strane svako teme.
- **Omotač.** [Konveksni omotač](pojam:konveksni-omotac) izbacuje tačku kad bi se preko nje skrenulo na pogrešnu stranu.
- **Tačke na istoj pravoj.** [Max Points on a Line](problem:0149#gruba_sila) broji tačke za koje je proizvod nula.
- **Poredak po uglu.** U [istom zadatku](problem:0149#uredjivanje) se smerovi uređuju proizvodom umesto uglom. To važi samo dok su svi smerovi unutar pola kruga.

## Površina celog poligona

Zbir proizvoda uzastopnih temena daje dvostruku površinu bilo kog prostog poligona. Znak zbira kaže smer obilaska:

```rust
fn double_area(points: &[(i64, i64)]) -> i64 {
    let next = points.iter().cycle().skip(1);
    points.iter().zip(next).map(|(p, q)| p.0 * q.1 - p.1 * q.0).sum()
}
let square = [(0, 0), (5, 0), (5, 5), (0, 5)];
assert_eq!(double_area(&square), 50); // suprotno od kazaljke
let mut back = square;
back.reverse();
assert_eq!(double_area(&back), -50); // u smeru kazaljke
```

## Zamke

- **Prekoračenje.** Množe se dve razlike. Za koordinate do 10⁴ proizvod razlika je do 4 · 10⁸, i sve staje u `i32`. Za koordinate do 10⁶ je već 4 · 10¹², pa treba `i64`. Pretvori brojeve **pre** oduzimanja i množenja.
- **Redosled.** u × v i v × u imaju suprotan znak. Zamena dva argumenta okrene svaki odgovor.
- **Smer ose.** Na ekranu y obično raste nadole, pa su levo i desno zamenjeni.
- **Decimalne koordinate.** Sa `f64` rezultat blizu nule nije pouzdan: tri tačke koje su na istoj pravoj umeju da daju sićušan broj bilo kog znaka.
- **Nije skalarni proizvod.** x₁ · x₂ + y₁ · y₂ govori o tome da li je ugao oštar ili tup, a ne o strani.
