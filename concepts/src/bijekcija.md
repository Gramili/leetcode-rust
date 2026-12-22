---
title: Bijection
serbian: Bijekcija (veza jedan na jedan)
summary: Svaki član jednog skupa ima tačno jedan par u drugom, i obrnuto. Jedna mapa proverava samo pola toga.
related: hashmap, hes-tabela, direktno-adresiranje, kanonski-oblik, bijektivni-brojni-sistem, permutacije, entry
---
## Šta je

Preslikavanje svakom članu prvog skupa daje jedan član drugog: slovu reč, kupcu šifru, starom nazivu nov. Ono je **bijekcija** kad važi i obrnuto: svaki član drugog skupa pripada tačno jednom članu prvog.

To su dva odvojena pravila:

1. **Isto u isto.** Jedan ključ nema dve vrednosti. Bez toga to nije ni preslikavanje.
2. **Različito u različito.** Dva ključa nemaju istu vrednost. Preslikavanje sa ovim svojstvom se zove *injekcija* ili „jedan na jedan“.

Za punu bijekciju treba još da u drugom skupu niko ne ostane bez para. Kad se drugi skup sastoji baš od vrednosti koje su se pojavile, to važi samo po sebi, pa ostaju dva pravila.

## Zašto jedna mapa nije dovoljna

Obrazac `abcb` i reči `pas mis pas mis` daju parove a→pas, b→mis, c→pas, b→mis. Mapa od slova ka reči ne vidi nikakav problem, jer nijedno slovo nema dve reči:

```rust
use std::collections::HashMap;

/// Proverava samo prvo pravilo.
fn one_way<'a>(keys: &str, values: &[&'a str]) -> bool {
    let mut map: HashMap<char, &'a str> = HashMap::new();
    (keys.chars().zip(values)).all(|(k, v)| *map.entry(k).or_insert(v) == *v)
}

assert!(!one_way("aa", &["pas", "mis"])); // isto slovo, dve reči: vidi
assert!(one_way("abcb", &["pas", "mis", "pas", "mis"])); // a i c: ne vidi
```

Mapa se uvek pita po ključu. Pitanje „da li je ova vrednost već nečija“ ide u drugom smeru, i na njega ona nema brz odgovor.

## Četiri načina da se proveri i drugi smer

| Način | Šta se pamti | Kada |
|---|---|---|
| dve mape | ključ → vrednost i vrednost → ključ | opšti slučaj; zna se i s kim je sukob |
| mapa i skup | ključ → vrednost, i skup zauzetih vrednosti | kad nije važno čija je vrednost |
| traženje kroz vrednosti | samo jedna mapa ili tabela | kad ključeva ima malo, na primer 26 |
| poslednje mesto | za ključ i za vrednost, gde su poslednji put viđeni | kad se samo traži da ili ne |

Dve mape, u jednom prolazu:

```rust
use std::collections::HashMap;

fn one_to_one(pairs: &[(&str, &str)]) -> bool {
    let (mut to, mut back) = (HashMap::new(), HashMap::new());
    pairs.iter().all(|&(a, b)| {
        *to.entry(a).or_insert(b) == b && *back.entry(b).or_insert(a) == a
    })
}

assert!(one_to_one(&[("K1", "A"), ("K2", "B"), ("K1", "A")]));
assert!(!one_to_one(&[("K1", "A"), ("K1", "B")])); // jedan ključ, dve vrednosti
assert!(!one_to_one(&[("K1", "A"), ("K2", "A")])); // dva ključa, ista vrednost
```

Isto se vidi na slici, gde je u prvom redu ključ, a u drugom vrednost:

```niz
ključ      | a b (c) b
vrednost   | pas mis (pas) mis
```

## Provera brojanjem

Bijekcija može da se prepozna i bez mapa. Uzmi sve **različite parove**. Ako ih ima tačno koliko i različitih ključeva, nijedan ključ nije u dva para. Ako ih ima koliko i različitih vrednosti, nije ni nijedna vrednost.

```rust
use std::collections::HashSet;

fn by_counting(pairs: &[(char, char)]) -> bool {
    let all: HashSet<_> = pairs.iter().collect();
    let left: HashSet<_> = pairs.iter().map(|p| p.0).collect();
    let right: HashSet<_> = pairs.iter().map(|p| p.1).collect();
    all.len() == left.len() && all.len() == right.len()
}

assert!(by_counting(&[('e', 'a'), ('g', 'd'), ('g', 'd')]));
assert!(!by_counting(&[('b', 'b'), ('a', 'a'), ('d', 'b')]));
```

Sporije je, i ne kaže gde je sukob, ali je dobra nezavisna provera u testu. U SQL-u je to najkraći oblik: uporede se `COUNT(DISTINCT ...)` za parove, za prvu i za drugu kolonu.

## Bijekcija kao način brojanja

Ako između dva skupa postoji bijekcija, oni imaju isti broj članova. Zato se umesto jednog skupa može brojati drugi, lakši. Podskupova od n članova ima 2ⁿ, jer svaki odgovara tačno jednom broju od n bitova: bit kaže da li je član uzet.

Iz istog razloga [bijektivni brojni sistem](pojam:bijektivni-brojni-sistem) ima to ime: svaki broj ima tačno jedan zapis. A [kanonski oblik](pojam:kanonski-oblik) pravi vezu jedan na jedan između grupa jednakih stvari i njihovih zapisa.

## Zamke

- **Provera samo jednog smera.** Najčešća greška. Test koji je hvata: isti ulaz sa zamenjenim stranama mora da da isti odgovor.
- **Različite dužine.** Kad se dva spiska uparuju po mestu, `zip` staje kod kraćeg i ćutke odbaci višak. Dužine se zato porede posebno.
- **Sukob samo na prvom mestu.** Kad se čiste stvarni podaci, korisnije je prijaviti sve sporne parove nego stati na prvom.
- **Mapa prepiše staru vrednost.** `insert` u Rustu vrati prethodnu vrednost, i ona ne sme da se zanemari: baš ona pokazuje sukob.

## Na delu

[Word Pattern](problem:0290#zadatak) traži bijekciju između slova i reči, i pokazuje gde jedna mapa pogreši. [Isomorphic Strings](problem:0205#zamene) traži isto između slova dve reči, pa mape mogu da budu male tabele.
