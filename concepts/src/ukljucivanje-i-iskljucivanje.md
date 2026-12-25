---
title: Inclusion-exclusion
serbian: Uključivanje i isključivanje
summary: Izbroj sve, oduzmi loše, pa ispravi ono što je oduzeto više puta.
related: prefiksni-zbirovi-u-tabeli, sazimanje-koordinata, binomni-koeficijenti, kombinacije, matematika, prebrojavanje, bitmaska
---
## Ideja

Nekad je teško izbrojati ono što valja, a lako izbrojati sve i lako izbrojati ono što ne valja. Tada je

**dobri = svi − loši**

Teškoća je u tome što „loši“ obično dolaze iz više grupa, a grupe se **preklapaju**. Ko je u dve grupe, oduzet je dvaput, i mora jednom da se vrati.

## Dve i tri grupe

Koliko brojeva od 1 do 30 nije deljivo ni sa 2, ni sa 3, ni sa 5?

| Korak | Računa se | Zbir |
|---|---|---|
| Svi | 30 | 30 |
| Oduzmi deljive sa 2, 3, 5 | −15 −10 −6 | −1 |
| Vrati deljive sa 6, 10, 15 | +5 +3 +2 | 9 |
| Oduzmi deljive sa 30 | −1 | 8 |

Pravilo: presek neparnog broja grupa se oduzima, a parnog dodaje. Tako se svaki loš element na kraju izbroji tačno nula puta.

Najmanji primer, sa samo dve grupe, je površina koju pokrivaju dva pravougaonika: [zbir manje presek](problem:0223#presek). Isto pravilo sastavlja [zbir pravougaonika u tabeli](problem:0304#uglovi) od četiri unapred zapisana zbira: višak iznad i višak levo se oduzmu, a ugao, koji je u oba, vrati se jednom.

```rust
/// Koliko brojeva od 1 do n nije deljivo nijednim od datih prostih.
fn untouched(n: u32, primes: &[u32]) -> i64 {
    let mut total = 0_i64;
    for group in 0..1_u32 << primes.len() {
        let product: u32 = primes
            .iter()
            .enumerate()
            .filter(|(i, _)| group >> i & 1 == 1)
            .map(|(_, p)| p)
            .product();
        let sign = if group.count_ones() % 2 == 0 { 1 } else { -1 };
        total += sign * i64::from(n / product);
    }
    total
}

assert_eq!(untouched(30, &[2, 3, 5]), 8); // 1 7 11 13 17 19 23 29
assert_eq!(untouched(30, &[]), 30);
```

Svaki podskup grupa je jedna [bitmaska](pojam:bitmaska). Za k grupa ih je 2ᵏ, pa je ovo upotrebljivo do dvadesetak grupa.

## Podela po prvoj grešci

Često postoji prirodan redosled, i tada ima mnogo jeftiniji način. Umesto da se preklapanja ispravljaju, loši se podele tako da se **ne preklapaju**: svaki ide u grupu po prvoj grešci koju napravi.

U zadatku [Unique Paths II](problem:0063#oduzimanje) se broje putevi koji ne staju ni na jednu prepreku. Svaki loš put ima tačno jednu prvu prepreku P:

**čisti(X) = svi(start → X) − Σ čisti(P) · svi(P → X)**, gde zbir ide po svim preprekama P pre X.

Činilac „čisti(P)“ kaže da put do P nije udario ni u šta ranije, pa nema dvostrukog brojanja. Umesto 2ᵏ podskupova se radi oko k² / 2 oduzimanja.

```rust
fn choose(n: u64, k: u64) -> u64 {
    (1..=k).fold(1, |value, i| value * (n - k + i) / i)
}
/// Putevi između dva polja, samo udesno i nadole.
fn free(a: (u64, u64), b: (u64, u64)) -> u64 {
    if b.0 < a.0 || b.1 < a.1 {
        return 0;
    }
    choose(b.0 - a.0 + b.1 - a.1, b.0 - a.0)
}

// Tabela 4 x 4 sa preprekama, poređanim red po red; poslednji je cilj.
let points = [(1, 1), (2, 2), (3, 3)];
let mut clean: Vec<u64> = Vec::new();
for (i, &p) in points.iter().enumerate() {
    let bad: u64 = (0..i).map(|j| clean[j] * free(points[j], p)).sum();
    clean.push(free((0, 0), p) - bad);
}
assert_eq!(clean, [2, 2, 4]);
```

Za cilj: svih puteva je 20. Preko (1, 1) kao prve ih ide 2 · 6 = 12, a preko (2, 2) kao prve 2 · 2 = 4. Ostaju 4, i to su oni koji zaobilaze celu dijagonalu.

## Najjednostavniji oblik

Kad je samo jedna grupa loša, ništa ne treba ispravljati. Broj nizova od n bacanja novčića sa **bar jednim** pismom je 2ⁿ − 1, jer je loš samo niz bez pisma. Reči „bar jedan“ u tekstu zadatka su dobar znak da treba brojati suprotno.

## Kada ne pomaže

- Kad se i loši teško broje. Cela ušteda dolazi iz toga što je za njih formula poznata.
- Kad je grupa mnogo, a redosleda nema. Tada ostaje 2ᵏ podskupova.
- Kad je obično brojanje već dovoljno jeftino. U zadatku 63 tabela ima najviše 10.000 polja, pa je [jedan red](problem:0063#jedan_red) uvek brži od oduzimanja.

## Na šta paziti

- **Znak.** Međuzbir ume da ode ispod nule, kao −1 u tabeli gore. Neoznačen tip bi se tu prelio. Treba označen broj, ili prvo sabrati sve što se dodaje.
- **Modul.** Ako se računa ostatak, oduzimanje može da da negativan broj, pa se pre ostatka doda modul.
- **Presek nije uvek proizvod.** „Deljiv sa 4 i sa 6“ znači deljiv sa 12, a ne sa 24. Primer iznad radi zato što su brojevi prosti.
