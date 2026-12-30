---
title: Median
serbian: Medijana
summary: Srednji broj po veličini. Daje najmanji zbir udaljenosti do svih ostalih, i ne pomera se zbog jednog dalekog podatka.
related: izbor-k-tog-elementa, dva-hipa, sortiranje, prefiksni-zbirovi, prebrojavanje, intervali, matematika, f64
---
## Šta je

Medijana je broj u sredini uređenog spiska: isto toliko ih je ispred i iza njega. Kad je brojeva paran broj, u sredini su dva, pa se obično uzima njihov prosek.

```niz
neparno | 35 80 {240} 620 910
parno | 35 50 {80} {240} 620 910
```

U prvom redu medijana je 240, a u drugom (80 + 240) / 2 = 160.

```rust
fn median(numbers: &[i32]) -> f64 {
    let mut sorted = numbers.to_vec();
    sorted.sort_unstable();
    let n = sorted.len();
    // Kad je n neparan, oba mesta su ista.
    f64::from(sorted[(n - 1) / 2] + sorted[n / 2]) / 2.0
}

assert_eq!(median(&[620, 35, 240, 910, 80]), 240.0);
assert_eq!(median(&[620, 35, 240, 910, 80, 50]), 160.0);
```

Mesta `(n - 1) / 2` i `n / 2` pokrivaju oba slučaja bez grananja.

## Medijana i prosek

Prosek zavisi od toga **koliko** je ko daleko, a medijana samo od toga **sa koje je strane**. Zato jedan pogrešan ili izuzetan podatak pomeri prosek koliko god hoće, a medijanu jedva:

```rust
let usual = [10, 11, 12, 13, 14];
let spoiled = [10, 11, 12, 13, 1400];

let mean = |a: &[i32]| a.iter().sum::<i32>() / a.len() as i32;
assert_eq!((mean(&usual), usual[2]), (12, 12));
assert_eq!((mean(&spoiled), spoiled[2]), (289, 12)); // medijana ista
```

Za plate, cene stanova i vreme odgovora servera se zato navodi medijana. Prosek ostaje pravi izbor kad je važan **ukupan zbir**: koliko će struje potrošiti svi uređaji zajedno, na primer.

## Najmanji zbir udaljenosti

Kuće su duž jedne ulice. Gde postaviti stanicu, da svi zajedno najmanje hodaju? Odgovor je medijana. Postoje dva kratka dokaza, i oba vredi znati.

**Pomeranje.** Neka je levo od stanice L kuća, a desno D. Pomeri stanicu za korak udesno: L kuća hoda korak više, D korak manje. Zbir se promeni za L − D. Dok je desno više kuća, pomeranje udesno se isplati. Staje se kad se strane izjednače, a to je sredina.

**Uparivanje.** Upari prvu kuću sa poslednjom, drugu sa pretposlednjom, i tako redom:

```niz
kuće | [0] (0) {1} (1) [6]
par spolja | [0] _ _ _ [6]
par unutra | _ (0) _ (1) _
```

Dve kuće jednog para hodaju zajedno bar koliko je razmak između njih, a tačno toliko kad je stanica između. Sredina je između kod **svakog** para. Zato je zbir razmaka najmanji mogući zbir, i medijana ga dostiže:

```rust
fn walk(homes: &[i32], stop: i32) -> i32 {
    homes.iter().map(|h| (h - stop).abs()).sum()
}

let homes = [0, 0, 1, 1, 6]; // uređene
let best = (0..=6).map(|stop| walk(&homes, stop)).min();
assert_eq!(best, Some(walk(&homes, homes[2]))); // medijana, 1

// Isti zbir iz parova: (6 - 0) + (1 - 0).
let pairs: i32 = (0..homes.len() / 2)
    .map(|i| homes[homes.len() - 1 - i] - homes[i])
    .sum();
assert_eq!(best, Some(pairs));

// Prosek je 1,6, zaokruženo 2, i lošiji je.
assert_eq!((walk(&homes, 1), walk(&homes, 2)), (7, 10));
```

Kad je kuća paran broj, svako mesto između dve srednje je jednako dobro.

Isto pitanje bez ulice je zadatak [Minimum Moves to Equal Array Elements II](problem:0462#dva_kraja): brojevi se povećavaju ili smanjuju za jedan dok ne budu jednaki.

Kad korak na jednu stranu košta više nego na drugu, cilj se pomera iz sredine. Ako povećanje košta `up`, a smanjenje `down`, najbolje je mesto na udelu `down / (up + down)` uređenog niza:

```rust
let sorted = [10, 20, 30, 40]; // smanjenje je tri puta skuplje
let (up, down) = (1, 3);
let price = |t: i32| -> i32 {
    let one = |x: &i32| (t - x).max(0) * up + (x - t).max(0) * down;
    sorted.iter().map(one).sum()
};
let place = sorted.len() * down as usize / (up + down) as usize;
assert_eq!(sorted[place], 40);
assert_eq!((0..=50).map(price).min(), Some(price(40)));
assert!(price(20) > price(40));
```

## Šta prosek čini najmanjim

I prosek je najbolji, ali po drugoj meri: on daje najmanji zbir **kvadrata** udaljenosti. Kvadrat kažnjava velike udaljenosti mnogo jače, pa prosek popušta najdaljem. Ko pomeša te dve mere, dobije rešenje koje na simetričnim primerima radi, a na ostalim ne.

Treća mera je **najveća** udaljenost. Nju najmanjom čini sredina između najmanjeg i najvećeg broja, a ostali brojevi ne utiču uopšte.

| Šta treba da bude najmanje | Najbolje mesto |
|---|---|
| zbir udaljenosti | medijana |
| zbir kvadrata udaljenosti | prosek |
| najveća udaljenost | sredina između krajnjih |

## Dve ose

Kad se ide po ulicama, dakle gore-dole i levo-desno, put je zbir dva nezavisna dela. Najbolje mesto je tada srednji red i srednja kolona, svako za sebe. Korak po korak je to u zadatku [Best Meeting Point](problem:0296#medijane). Isti zbir može da se dobije i bez medijane, kao [broj prelazaka preko linija](problem:0296#prelasci).

Za vazdušnu liniju ovo **ne važi**: tamo ose nisu nezavisne.

## Kako se računa

| Situacija | Način | Vreme |
|---|---|---|
| ceo spisak, jednom | [select_nth_unstable](problem:0462#biblioteka) | O(n) |
| spisak je već uređen | pročitaj sredinu | O(1) |
| dva uređena spiska | [podela oba](problem:0004#podela) | O(log min(m, n)) |
| brojevi stižu, a pita se stalno | [dva hipa](pojam:dva-hipa) | O(log n) po broju |
| vrednosti iz malog raspona | [prebrojavanje](pojam:prebrojavanje) | O(raspon) po pitanju |

Četvrti red, sa merenjem svih načina, je zadatak [Find Median from Data Stream](problem:0295#dva_hipa).

## Medijana u prozoru

Kad se traži medijana poslednjih k brojeva, u svakom koraku jedan broj uđe, a jedan izađe. Prosek se tada popravi u dve operacije, a medijana ne može: izlazak pomera brojanje, ma koji broj izašao. Za mali prozor je dovoljno držati ga [uređenog](problem:0480#uredjen_prozor), a za veliki i poznat unapred se uređuje [blok po blok](problem:0480#liste_po_blokovima).

## Zamke

- **Celobrojni prosek dva srednja.** `(1 + 2) / 2` je u celim brojevima 1, a medijana je 1,5.
- **Prelivanje.** Zbir dva velika broja tipa `i32` ne mora da stane u `i32`. Tada pretvori u `f64` ili `i64` pre sabiranja.
- **Srednji po mestu u ulazu.** Sredina neuređenog spiska nije medijana.
- **Dve srednje.** Ako treba postojeći podatak, a ne prosek (medijana datuma, na primer), odluči unapred da li se uzima leva ili desna.
- **Medijane se ne spajaju.** Medijana medijana po danima nije medijana cele nedelje. Zbirovi i brojevi mogu da se sabiraju, a medijana traži sve podatke, ili bar njihov histogram.
