---
title: Tree successor
serbian: Sledbenik u stablu
summary: Najmanja vrednost veća od zadate. U stablu pretrage se nalazi jednim silaskom od korena, bez steka i bez obilaska.
related: binarno-stablo-pretrage, obilazak-stabla, binarna-pretraga, stek, impl-iterator, morisov-obilazak, btreeset, partition-point
---
## Čemu služi

Sledbenik broja x je **najmanji broj u stablu koji je veći od x**. Broj x pri tom ne mora ni da postoji u stablu. Isto pitanje se u praksi postavlja ovako:

- prikazano je 20 redova, poslednji ima ključ 120: koji je sledeći?
- koji je prvi slobodan termin posle 14:30?
- koja je najmanja veličina kutije u koju staje paket od 37 cm?

U [stablu pretrage](pojam:binarno-stablo-pretrage) odgovor ne traži obilazak. Dovoljan je jedan put od korena naniže.

## Pravilo

Kreni od korena i svaki čvor uporedi sa x:

1. **Čvor je veći od x:** on je kandidat. Zapamti ga i idi **levo**, jer samo tamo može da bude manji, a da i dalje bude veći od x.
2. **Čvor nije veći od x:** ni on ni bilo šta levo od njega ne dolazi u obzir. Idi **desno**.

Kad put stigne do praznog mesta, odgovor je poslednji zapamćen kandidat. Ako kandidata nije bilo, x je veći ili jednak od svega u stablu.

Stablo sa vrednostima 2, 4, 7, 10, 12, 15, 20, 25, gde je koren 10, traži sledbenika broja 12:

```niz
10 nije veći od 12, desno      | ~2 ~4 ~7 [10] 12 15 20 25
20 jeste, kandidat, levo       | ~2 ~4 ~7 ~10 12 15 (20):kandidat ~25
15 jeste, bolji, levo          | ~2 ~4 ~7 ~10 12 (15):kandidat ~20 ~25
12 nije, desno nema ničega     | ~2 ~4 ~7 ~10 ~12 {15}:odgovor ~20 ~25
```

Prigušeno je ono što je odbačeno. Vidi se da je ovo [binarna pretraga](pojam:binarna-pretraga): deo koji je u igri se sužava sa obe strane, samo što sredinu bira oblik stabla.

## Kod

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

/// Najmanja vrednost strogo veća od `x`.
fn successor(root: &Option<Box<Node>>, x: i32) -> Option<i32> {
    let mut best = None;
    let mut spot = root;
    while let Some(node) = spot {
        if node.val > x {
            best = Some(node.val);
            spot = &node.left;
        } else {
            spot = &node.right;
        }
    }
    best
}

let leaf = |val| Some(Box::new(Node { val, left: None, right: None }));
let root = Some(Box::new(Node {
    val: 10,
    left: leaf(4),
    right: Some(Box::new(Node { val: 20, left: leaf(15), right: leaf(25) })),
}));

assert_eq!(successor(&root, 10), Some(15)); // dete, ali ne direktno
assert_eq!(successor(&root, 4), Some(10)); // predak
assert_eq!(successor(&root, 11), Some(15)); // 11 nije u stablu
assert_eq!(successor(&root, 25), None);
```

Druga i treća provera pokazuju zašto je silazak od korena zgodan. Sledbenik je nekad u desnom podstablu, a nekad je predak. Ko kreće od samog čvora mora da razlikuje ta dva slučaja, a za drugi mu treba i put naviše. Silazak od korena o tome ne mora da zna ništa.

## Kad je dat sam čvor

U zadatku [Inorder Successor in BST](problem:0285) dato je stablo, ali i čvor čiji se sledbenik traži. Tada postoje dva slučaja:

1. **Čvor ima desno dete.** Sledbenik je najmanji u desnom podstablu: jednom desno, pa levo dokle ide. Koren za to nije ni potreban.
2. **Desnog deteta nema.** Sledbenik je predak: poslednji od koga se na putu od korena skrenulo levo. To je isti silazak kao gore, samo što sme da stane čim stigne do čvora.

```niz
sledbenik od 10, ima desno | ~2 ~4 ~7 [10] {12}:sledbenik ~15 ~20 ~25
sledbenik od 7, nema desno | ~2 ~4 [7] {10}:predak ~12 ~15 ~20 ~25
```

Prvi slučaj je i osnova brisanja: kad čvor sa dva deteta treba izbaciti, na njegovo mesto dolazi sledbenik, a on je tada uvek u desnom podstablu i nema levo dete (zadatak [450](problem:0450#prevezivanje)).

Oba oblika su O(h). [Dva slučaja](problem:0285#dva_slucaja) su brža u proseku, jer je put kroz desno podstablo obično kratak. [Silazak od korena](problem:0285#silazak) je kraći za pisanje i radi i za vrednost koje u stablu nema.

## Zašto je tačno

Tokom silaska važi: ako sledbenik nije već zapamćeni kandidat, onda je u podstablu u koje se upravo ulazi.

Na početku je to celo stablo. Kad je čvor kandidat, sve desno od njega je veće od njega, dakle lošije, pa ostaje samo levo. Kad čvor nije veći od x, sve levo od njega je još manje, pa ostaje samo desno. Kad podstabla više nema, ostaje jedino kandidat.

## Ceo obilazak bez pamćenja puta

Ponavljanjem „daj sledbenika poslednje vrednosti“ dobija se [iterator](pojam:impl-iterator) koji pamti samo jedan broj. To je četvrto rešenje zadatka [173](problem:0173#od_korena). U poređenju sa [stekom](problem:0173#stek):

- stek zna gde je stao, pa ceo obilazak košta O(n), a pamti O(h) čvorova;
- sledbenik svaki put silazi ispočetka, pa ceo obilazak košta O(n · h), a pamti jedan broj.

Taj jedan broj ima prednost koju stek nema: ostaje ispravan i kad se stablo između dva koraka promeni, i može da se zapiše u fajl ili pošalje u adresi stranice. Zato se u bazama duge liste prelistavaju tako, sa `WHERE id > 120 ORDER BY id LIMIT 20`.

## Na obe strane od cilja

Zadatak [Closest Binary Search Tree Value II](problem:0272#dva-steka) traži k vrednosti oko cilja. Tamo jedan stek daje sledbenike, a drugi, u ogledalu, prethodnike. Oba se napune istim silaskom, pa se uzima bliži od dva vrha.

## U standardnoj biblioteci

Sopstveno stablo retko treba pisati. `BTreeSet` i `BTreeMap` to rade preko opsega:

```rust
use std::collections::BTreeSet;
use std::ops::Bound::{Excluded, Unbounded};

let set = BTreeSet::from([4, 10, 15, 20, 25]);
let after = |x: i32| set.range((Excluded(x), Unbounded)).next().copied();
let before = |x: i32| set.range(..x).next_back().copied();

assert_eq!(after(10), Some(15));
assert_eq!(before(10), Some(4)); // prethodnik: ogledalo istog pravila
assert_eq!(after(25), None);
```

U sortiranom nizu isto radi `partition_point(|&v| v <= x)`: vraća mesto prvog koji je veći.

## Kada ne pomaže

- **Uzimaju se sve vrednosti redom.** Tada je [obilazak](pojam:obilazak-stabla) jeftiniji, jer gornji deo puta ne prelazi iznova.
- **Stablo nije stablo pretrage.** Bez uređenosti se ne zna koju stranu odbaciti, pa mora da se obiđe sve.
- **Stablo je lanac.** Put je tada dug koliko i stablo, pa je jedan sledbenik O(n), a ceo obilazak O(n²).

## Zamke

- **Strogo veći.** Sa `>=` bi sledbenik broja koji je u stablu bio on sam, i obilazak bi se vrteo u mestu.
- **Ponovljene vrednosti.** Sledbenik preskače sve jednake. Ako ih ima, poredi se par (vrednost, redni broj), kao što se u bazi uz datum dodaje i `id`.
- **Rani izlaz kad se nađe x.** Čvor sa vrednošću x nije kraj puta: odgovor je tek desno od njega ili je već zapamćen.

## Složenost

Jedan sledbenik: O(h) vremena i O(1) memorije, gde je h visina. Za uravnoteženo stablo od 100.000 čvorova to je najviše 17 poređenja.
