---
title: Binary search tree
serbian: Binarno stablo pretrage
summary: Stablo u kom je levo od svakog čvora sve manje, a desno sve veće od njega.
related: binarno-stablo, obilazak-stabla, binarna-pretraga, morisov-obilazak, sortiranje, rekurzija, uravnotezeno-stablo, rotacija-stabla
---
## Pravilo

Binarno stablo pretrage (engleski: *binary search tree*, BST) je [binarno stablo](pojam:binarno-stablo) u kom za **svaki** čvor važi:

- svaka vrednost u njegovom levom podstablu je manja od njegove;
- svaka vrednost u njegovom desnom podstablu je veća od njegove.

Reč „podstablo“ je ovde najvažnija. Pravilo ne govori samo o deci, nego o svima ispod.

## Najčešća zabluda

Stablo `[5, 2, 8, null, null, 3, 9]` izgleda ispravno ako se svaki čvor uporedi samo sa svojom decom: 2 < 5 < 8 i 3 < 8 < 9. Ipak nije, jer je 3 u **desnom** podstablu petice.

```niz
po redu obilaska | 2 (5) (3) 8 9
```

Broj 3 stoji iza petice, dakle pretraga za njim bi od korena otišla levo i ne bi ga našla. Zadatak [Validate Binary Search Tree](problem:0098#zadatak) je ceo o ovoj zamci.

## Čemu služi

Traženje liči na [binarnu pretragu](pojam:binarna-pretraga): u svakom čvoru jedno poređenje kaže na koju stranu treba ići, a druga strana otpada cela.

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

/// Dodaje vrednost na jedino mesto na kom pravilo i dalje važi.
fn insert(mut spot: &mut Option<Box<Node>>, val: i32) {
    while let Some(node) = spot {
        spot = if val < node.val { &mut node.left } else { &mut node.right };
    }
    *spot = Some(Box::new(Node { val, left: None, right: None }));
}

fn contains(mut spot: &Option<Box<Node>>, val: i32) -> bool {
    while let Some(node) = spot {
        if val == node.val {
            return true;
        }
        spot = if val < node.val { &node.left } else { &node.right };
    }
    false
}

let mut root = None;
for val in [5, 2, 8, 1, 3, 9] {
    insert(&mut root, val);
}
assert!(contains(&root, 3));
assert!(!contains(&root, 7));
```

Oba postupka prođu najviše jedan put od korena naniže, dakle O(h) koraka. Za razliku od uređenog niza, ni dodavanje ne pomera ostale elemente.

## Obilazak po redu daje uređen niz

Ako se čvorovi obiđu redosledom levo, čvor, desno, vrednosti izlaze **od najmanje ka najvećoj**. Razlog je samo pravilo: pre čvora dolazi sve manje od njega, posle njega sve veće.

Važi i obrnuto: ako obilazak daje strogo rastući niz, stablo je ispravno. Zato se mnoga pitanja o stablu pretrage pretvore u pitanja o uređenom nizu:

| Pitanje o stablu | Pitanje o nizu |
|---|---|
| Da li je stablo ispravno? | Da li niz strogo raste? |
| Koji je k-ti najmanji? | Koji je k-ti element? |
| Koje su dve vrednosti zamenjene? | Na kojim mestima niz opada? |

Prvo pitanje je zadatak [98](problem:0098#prethodni), a poslednje zadatak [99](problem:0099#padovi). Sam obilazak je opisan na stranici [Obilazak stabla](pojam:obilazak-stabla).

## Svako podstablo je uzastopan deo

U istom obilasku se jedno podstablo prođe celo pre nego što se iz njega izađe. Zato su mu vrednosti u nizu jedna do druge, i pravilo važi za svaki deo posebno: podstablo je stablo pretrage tačno onda kad **njegov deo** raste. Niz može da se ne čuva, dovoljno je pamtiti gde je počeo rast koji još traje:

```rust
struct Node { val: i32, left: Option<Box<Node>>, right: Option<Box<Node>> }

/// Stanje: koliko je pročitano, poslednja vrednost, gde je počeo rast.
/// Upisuje vrhove svih podstabala koja su stabla pretrage.
fn visit(spot: &Option<Box<Node>>, at: &mut (usize, i32, usize), tops: &mut Vec<i32>) {
    let Some(node) = spot else { return };
    let first = at.0; // pre leve strane: tu počinje deo ovog podstabla
    visit(&node.left, at, tops);
    if node.val <= at.1 {
        at.2 = at.0;
    }
    (at.0, at.1) = (at.0 + 1, node.val);
    visit(&node.right, at, tops);
    if at.2 <= first {
        tops.push(node.val);
    }
}

let node = |val, left, right| Some(Box::new(Node { val, left, right }));
let small = node(5, node(1, None, None), node(8, None, None));
let root = node(10, small, node(15, None, node(7, None, None)));
let mut tops = Vec::new();
visit(&root, &mut (0, i32::MIN, 0), &mut tops);
assert_eq!(tops, [1, 8, 5, 7]); // 15 i 10 nisu, jer je 7 desno od njih
```

Tako radi izabrano rešenje zadatka [Largest BST Subtree](problem:0333#rastuci_deo).

## Preorder je takođe dovoljan

Redosled čvor, levo, desno kod stabla pretrage određuje ceo oblik, jer vrednost sama kaže na koju stranu ide. Nije svaki niz takav: kad se jednom ode desno od čvora, ništa manje od njega više ne sme da stigne. Provera je u zadatku [255](problem:0255#stek).

Zato poruka u kojoj se čuva stablo pretrage ne mora da beleži prazna mesta. Dokaz i dva načina čitanja su u zadatku [449](problem:0449#zadatak).

## Brisanje

Čvor bez dece se samo skine, a čvoru sa jednim detetom to dete dođe na mesto. Teško je kad ima **dva** deteta: iznad je jedno mesto, a ispod dva podstabla. Na to mesto sme samo sused po veličini, na primer [sledbenik](pojam:sledbenik-u-stablu), najmanji čvor desnog podstabla. On nema levo dete, pa se sam lako skida.

```niz
briše se 50, sused je 60 | 10 20 30 40 [50] (60) 65 70 90
posle brisanja           | 10 20 30 40 {60} 65 70 90
```

Može i kraće: celo levo podstablo se okači ispod najmanjeg u desnom. Red ostaje ispravan, ali stablo posle mnogo izmena postane višestruko dublje. Sva tri načina, sa izmerenim visinama, su u zadatku [Delete Node in a BST](problem:0450#prevezivanje).

## Intervali

Na pravilo se može gledati i odozgo. Koren sme da bude bilo šta. Čim se ode levo od čvora 5, sve ispod mora da bude manje od 5. Ako se zatim ode desno od čvora 2, mora da bude i veće od 2. Svaki čvor tako dobija interval, a postavili su ga **svi** njegovi preci:

| Korak | Dozvoljeno ispod |
|---|---|
| koren 5 | bilo šta |
| levo od 5 | manje od 5 |
| pa desno od 2 | između 2 i 5 |

Zato jedno poređenje sa dve granice zamenjuje poređenje sa celim podstablom.

Ista misao radi i za dve vrednosti odjednom: dok su obe na istoj strani čvora, silazi se za njima, a prvi čvor koji ih razdvoji je njihov najniži zajednički predak. Vidi [zadatak 235](problem:0235#silazak).

## Na šta paziti

- **Jednake vrednosti.** Ovde nisu dozvoljene, i poređenje je strogo. U drugim zadacima se duplikati smeju javiti na jednoj strani, pa to uvek treba proveriti.
- **Najmanji i najveći `i32`.** Oni su dozvoljene vrednosti, pa ne mogu da znače „nema granice“. Pomaže `i64` ili `Option`.
- **Oblik nije garantovan.** Kad se dodaju već uređene vrednosti, nastane lanac, i pretraga je O(n). Stabla koja se sama uravnotežuju, kao crveno-crna i B-stabla, to sprečavaju. Šta se time dobija, piše na stranici [Uravnoteženo stablo](pojam:uravnotezeno-stablo), a kako se postiže na stranici [Rotacija stabla](pojam:rotacija-stabla).

## U standardnoj biblioteci

Rust nema gotovo obično stablo pretrage, jer ga retko vredi pisati. `BTreeMap` i `BTreeSet` nude isto: uređene ključeve, brzo traženje i prolaz redom. Iznutra je to B-stablo, kome čvor drži više vrednosti, pa ređe skače po memoriji.

```rust
use std::collections::BTreeSet;

let set = BTreeSet::from([5, 2, 8, 1, 3, 9]);
assert!(set.iter().is_sorted());
assert_eq!(set.range(4..).next(), Some(&5)); // prvi koji nije manji od 4
```
