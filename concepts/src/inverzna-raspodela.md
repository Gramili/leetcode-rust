---
title: Inverse transform sampling
serbian: Uzorkovanje preko inverzne raspodele
summary: Ravnomeran broj od 0 do 1 se čita kao „koliki deo celine je ispred“, pa se nađe vrednost na tom mestu. Tako se iz jednog generatora dobija slučajan izbor bilo kog oblika.
related: slucajni-brojevi, uzorkovanje-odbacivanjem, rezervoarsko-uzorkovanje, prefiksni-zbirovi, alias-metod, partition-point, matematika, f64
---
## Problem

Generator daje broj od 0 do 1, svaki deo tog raspona sa istom šansom. A često treba nešto što **nije** ravnomerno: server koji dobija tri puta više zahteva od drugog, vreme do sledećeg poziva, udaljenost slučajne tačke od centra kruga.

## Ideja

Poređaj sve moguće vrednosti od najmanje ka najvećoj. Za svaku vrednost x postoji udeo F(x): kolika je šansa da ishod bude x ili manji. Taj udeo raste od 0 do 1.

Slučajan broj u od 0 do 1 pročitaj kao **mesto na toj lestvici**, i vrati vrednost koja je na njemu. Drugim rečima, F se obrne: x = F⁻¹(u).

## Zašto je tačno

Ishod je najviše x tačno onda kad je u najviše F(x). Pošto je u ravnomeran, šansa za to je baš F(x). To je upravo ono što se tražilo, i važi za svako x.

## Primer: izbor po težini

Serveri imaju težine 1, 3 i 6. F su [zbirovi od početka](pojam:prefiksni-zbirovi), 1, 4 i 10, podeljeni sa 10. Obrtanje je [binarna pretraga](pojam:partition-point): prvi zbir koji je veći od slučajnog broja.

```niz
težine | 1 3 6
zbirovi od početka | 1 4 {10}
slučajan broj 7 pripada | ~1 ~4 [10]:treći
```

```rust
let ends = [1, 4, 10];
let pick = |ticket: u32| ends.partition_point(|&end| end <= ticket);

// Svih deset mogućih brojeva, svaki sa istom šansom.
let mut times = [0; 3];
for ticket in 0..10 {
    times[pick(ticket)] += 1;
}
assert_eq!(times, [1, 3, 6]);
```

Umesto uzorka se prođu svi ishodi, pa je provera tačna, bez tolerancije.

Isti izbor, sa brojem celih tačaka kao težinom, je zadatak [Random Point in Non-overlapping Rectangles](problem:0497#prefiksni_zbirovi). Kad je težina mnogo i ne menjaju se, [Alias method](pojam:alias-metod) bira bez pretrage.

## Primer: tačka u krugu

Udaljenost od centra nije ravnomerna: dalje od centra ima više mesta. Udeo kruga koji je bliži od d je F(d) = d², za poluprečnik 1. Obrnuto od kvadrata je **koren**, pa je udaljenost √u.

```rust
let n = 1000;
let near = |distance: fn(f64) -> f64| {
    let units = (0..n).map(|i| (f64::from(i) + 0.5) / f64::from(n));
    units.filter(|&u| distance(u) < 0.5).count()
};
// Krug od pola poluprečnika je četvrtina površine.
assert_eq!(near(f64::sqrt), 250);
// Bez korena u njega padne polovina tačaka.
assert_eq!(near(|u| u), 500);
```

To je zadatak [Generate Random Point in a Circle](problem:0478#ugao_i_koren), a šta se desi bez korena vidi se [tamo na slici](problem:0478#zamka).

## Primer: vreme do sledećeg događaja

Kad događaji stižu nezavisno, u proseku na svakih m sekundi, udeo čekanja kraćih od t je F(t) = 1 − e^(−t/m). Obrtanjem se dobije t = −m · ln(1 − u). Tako se u simulaciji prave dolasci kupaca ili zahteva.

```rust
let mean = 10.0;
let wait = |u: f64| -mean * (1.0 - u).ln();
assert_eq!(wait(0.0), 0.0);
// Polovina čekanja je kraća od 6,93 sekunde, iako je prosek 10.
assert!((wait(0.5) - 6.931).abs() < 0.001);

let n = 100_000;
let sum: f64 = (0..n).map(|i| wait((f64::from(i) + 0.5) / f64::from(n))).sum();
assert!((sum / f64::from(n) - mean).abs() < 0.01);
```

Piše se 1 − u, a ne u: generator ume da vrati nulu, a logaritam nule nije konačan broj. Jedinicu ne vraća nikad.

## Prema odbacivanju

| | inverzna raspodela | [odbacivanje](pojam:uzorkovanje-odbacivanjem) |
|---|---|---|
| slučajnih brojeva | uvek jedan po vrednosti | nepoznato unapred |
| najgori slučaj | ograničen | bez granice |
| šta mora da se zna | F i njeno obrtanje | samo kako proveriti ishod |
| cena | račun obrnute funkcije | ponovljeni pokušaji |

Ni jedno nije uvek brže. Za krug je u merenjima odbacivanje brže, jer ne računa sinus i kosinus. Za izbor po težini obično vredi ovo.

## Kada ne pomaže

- **F nema oblik koji ume da se obrne.** Zvonasta kriva je poznat primer: tada se koristi poseban postupak, tabela, ili odbacivanje.
- **Više povezanih vrednosti.** Obrtanje radi za jedan broj. Tačka u krugu je uspela jer se rastavlja na udaljenost i ugao koji ne zavise jedno od drugog. Za nepravilan oblik takvog rastavljanja nema.
- **Težine se stalno menjaju.** Zbirovi od početka se tada stalno prave iznova; [Fenwick tree](pojam:fenvikovo-stablo) menja jednu težinu i nalazi mesto u O(log n).

## Zamke

- **Ravnomerno po pogrešnoj veličini.** Udaljenost, geografska širina i prečnik izgledaju kao prirodan izbor, a ravnomerna treba da bude površina. Uvek prvo napiši F.
- **Granica kod izbora po težini.** Uslov je `end <= ticket`, a ne `<`. Sa pogrešnim znakom prvi dobije jedan ishod više, a poslednji jedan manje.
- **Nula i jedinica.** Proveri šta funkcija radi baš za u = 0, i da li generator ume da vrati 1.
