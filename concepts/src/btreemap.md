---
title: BTreeMap
serbian: Uređena mapa
summary: Mapa iz standardne biblioteke koja ključeve drži uređene; upis i pretraga su O(log n), a prolaz ide od najmanjeg ka najvećem ključu.
related: btreeset, hashmap, entry, or-default, into-values, sortiranje, binarno-stablo-pretrage, uravnotezeno-stablo, sazimanje-koordinata
---
## Čemu služi

`BTreeMap<K, V>` čuva parove ključ i vrednost, kao i [HashMap](pojam:hashmap), ali su ključevi uvek uređeni. Uzima se kad je redosled ključeva deo odgovora, a ne samo sredstvo da se nešto nađe:

- vrednosti treba ispisati po danima, kolonama ili ocenama, od najmanje ka najvećoj;
- pita se šta je između dva ključa, ili koji je prvi ključ posle zadatog;
- stalno treba najmanji ili najveći ključ, a mapa se usput menja.

```rust
use std::collections::BTreeMap;

let mut by_day: BTreeMap<u32, Vec<&str>> = BTreeMap::new();
for (day, name) in [(12, "Ana"), (3, "Vuk"), (12, "Iva"), (7, "Mia")] {
    by_day.entry(day).or_default().push(name);
}
// Redosled upisa je bio 12, 3, 12, 7, a prolaz ide po ključu.
let days: Vec<u32> = by_day.keys().copied().collect();
assert_eq!(days, [3, 7, 12]);
// Unutar jednog ključa ostaje redosled dopisivanja.
assert_eq!(by_day[&12], ["Ana", "Iva"]);
```

U zadatku [Binary Tree Vertical Order Traversal](problem:0314#mapa) ključ je broj kolone, i sme da bude negativan. Na kraju su kolone već poređane sleva nadesno.

## Kako radi

Unutra je B-stablo: [uravnoteženo stablo](pojam:uravnotezeno-stablo) u kom svaki čvor drži više ključeva jedan do drugog, u Rustu najviše 11. Zato je stablo plitko, a pretraga unutar čvora čita susednu memoriju. Pri upisu se pun čvor podeli na dva, pa sva dna ostaju na istoj dubini.

Kako takvo stablo raste, korak po korak, pokazuje stranica o B-stablu u celini struktura napravljenih od nule.

| Operacija | BTreeMap | HashMap |
|---|---|---|
| upis, čitanje, brisanje | O(log n) | O(1) u proseku |
| najmanji ili najveći ključ | O(log n) | O(n) |
| ključevi od a do b | O(log n + broj nađenih) | O(n) |
| prolaz kroz sve | uređen | proizvoljan redosled |

Kako su ključevi poređani po blokovima na heap-u, i šta se desi kad se čvor napuni: [BTreeMap in memory](celina:memory/btree_map_layout).

## Opseg i ivice

```rust
use std::collections::BTreeMap;

let prices = BTreeMap::from([(1, 100), (10, 120), (20, 90)]);

// Poslednja cena koja je važila 15. dana: najveći ključ koji nije veći.
assert_eq!(prices.range(..=15).next_back(), Some((&10, &120)));
// Prva promena posle 10. dana.
assert_eq!(prices.range(11..).next(), Some((&20, &90)));
// Krajevi.
assert_eq!(prices.first_key_value(), Some((&1, &100)));
assert_eq!(prices.last_key_value(), Some((&20, &90)));
```

Pitanje „šta je važilo u tom trenutku“ je najčešći razlog da se `BTreeMap` uzme u stvarnom programu.

Isti poziv nalazi i levog suseda. Kad su ključevi počeci opsega, a vrednosti njihovi krajevi, `range(..=v).next_back()` je jedini opseg u kom v može da bude. Tako radi [uređena mapa u zadatku Data Stream as Disjoint Intervals](problem:0352#mapa).

## Kada ne pomaže

- **Redosled nije bitan.** Tada je `HashMap` obično brži, a kaže i jasnije šta se hoće.
- **Ključevi su mali uzastopni celi brojevi.** Dovoljan je niz, sa pomerajem ako počinju ispod nule. Baš tako izabrano rešenje [istog zadatka](problem:0314#brojanje) izbegne mapu.
- **Podaci se upišu jednom, pa samo čitaju.** Uređen `Vec` i [binarna pretraga](pojam:binarna-pretraga) zauzimaju manje memorije.
- **Traži se k-ti po redu.** `BTreeMap` ne pamti koliko je ključeva u kojoj grani, pa `iter().nth(k)` broji od početka.

## Zamke

- **Ključ mora da ima `Ord`.** `f64` ga nema, jer se NaN ne može uporediti ni sa čim.
- **Redosled teksta je po bajtovima**, a ne po abecedi: „Zoran“ dolazi pre „ana“, a „č“ posle „z“.
- **Obrnut opseg ruši program.** `range(5..3)` ne vraća ništa prazno, nego izaziva paniku.

```rust
use std::collections::BTreeMap;

let map = BTreeMap::from([(1, 'a'), (4, 'b')]);
let caught = std::panic::catch_unwind(|| map.range(5..3).count());
assert!(caught.is_err());
```

- **Menjanje ključa kroz `RefCell` ili `Cell`** posle upisa kvari redosled, i pretraga ga više ne nalazi. Ključ se ne menja: obriše se, pa upiše nov.
