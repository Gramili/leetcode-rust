---
title: Balanced tree
serbian: Uravnoteženo stablo
summary: Stablo u kom se visine levog i desnog podstabla ni kod jednog čvora ne razlikuju za više od jedan, pa mu je visina O(log n).
related: binarno-stablo, binarno-stablo-pretrage, rotacija-stabla, podeli-pa-vladaj, binarna-pretraga, rekurzija, binaryheap
---
## Zašto je visina važna

U [binarnom stablu pretrage](pojam:binarno-stablo-pretrage) se do svakog broja stiže jednim putem od korena naniže. Traženje, dodavanje i brisanje zato koštaju onoliko koliko je stablo visoko. A visina ne zavisi samo od broja čvorova, nego i od oblika:

| Oblik | Visina za n čvorova | Za n = 10.000 |
|---|---|---|
| najniži mogući | ⌊log₂ n⌋ + 1 | 14 |
| uravnotežen, najgori slučaj | oko 1,44 · log₂ n | 18 |
| lanac | n | 10.000 |

Lanac nije redak slučaj. Nastaje čim se brojevi ubacuju u uređenom redosledu, a podaci iz baze ili datoteke često stižu baš tako.

## Definicija

Visina praznog stabla je 0, a visina čvora je za jedan veća od visine višeg podstabla. Stablo je **uravnoteženo** ako za **svaki** čvor važi:

**Visina levog i visina desnog podstabla razlikuju se najviše za jedan.**

Reč „svaki“ je ovde najvažnija. Nije dovoljno uporediti samo strane korena. Stablo može da ima levo i desno lanac iste dužine: koren je tada u ravnoteži, a čvorovi ispod njega nisu.

```rust
//        4
//       / \
//      /   \
//     1     7        čvor 4: visine 3 i 3, razlika 0
//      \   /         čvor 1: visine 0 i 2, razlika 2
//       2 6          čvor 7: visine 2 i 0, razlika 2
//       | |
//       3 5          (3 je desno od 2, a 5 levo od 6)
```

Zbog čvorova 1 i 7 stablo nije uravnoteženo, iako koren jeste u ravnoteži.

## Zašto je visina tada O(log n)

Definicija govori samo o susednim visinama, a zaključak je o celom stablu. Veza između njih se vidi kad se pitanje okrene: **koliko najmanje čvorova** ima uravnoteženo stablo visine h? Označimo to sa N(h).

Stablo visine h ima bar jedno podstablo visine h − 1. Drugo sme da bude niže, ali najviše za jedan, dakle visine bar h − 2. Uz koren:

`N(h) = 1 + N(h − 1) + N(h − 2)`, uz `N(0) = 0` i `N(1) = 1`.

To je skoro isto pravilo kao za [Fibonačijeve brojeve](pojam:fibonacijevi-brojevi), i vrednosti rastu isto tako brzo:

| h | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| N(h) | 1 | 2 | 4 | 7 | 12 | 20 | 33 | 54 |

Pošto je N(h − 1) ≥ N(h − 2), važi i N(h) > 2 · N(h − 2). Dakle, na svaka dva nivoa se najmanji broj čvorova bar udvostruči. Posle h nivoa ih je bar oko 2 na stepen h / 2, pa visina ne može da pređe 2 · log₂ n. Tačniji račun, preko zlatnog preseka, daje granicu od oko 1,44 · log₂ n.

```rust
/// Najveća visina koju uravnoteženo stablo sa n čvorova sme da ima.
fn tallest(n: u64) -> u32 {
    let (mut height, mut least, mut next) = (0, 0, 1);
    // least je N(height), a next je N(height + 1).
    while next <= n {
        (least, next) = (next, 1 + least + next);
        height += 1;
    }
    height
}

assert_eq!(tallest(7), 4);      // najniže moguće ima 3 nivoa
assert_eq!(tallest(12), 5);     // najniže moguće ima 4
assert_eq!(tallest(10_000), 18);
assert_eq!(tallest(1_000_000), 28);
```

Za milion čvorova je najgori slučaj 28 koraka, a najbolji 20. Zato je dovoljno zahtevati „približno“ jednake visine, i nema potrebe insistirati na najnižem stablu.

## Kako se proverava

Za proveru čvora trebaju visine njegovih podstabala. Ko ih za svaki čvor računa iznova, isti donji čvor broji za svakog pretka, i za lanac to bude O(n²). Dovoljan je jedan obilazak, ako funkcija odjednom vrati i visinu i odgovor: `None` znači da je neravnoteža već nađena.

```rust
struct Node {
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

/// Visina, ili None ako stablo nije uravnoteženo.
fn balanced_height(spot: &Option<Box<Node>>) -> Option<u32> {
    let Some(node) = spot else { return Some(0) };
    let left = balanced_height(&node.left)?;
    let right = balanced_height(&node.right)?;
    (left.abs_diff(right) <= 1).then_some(1 + left.max(right))
}

let node = |left, right| Some(Box::new(Node { left, right }));
let chain = || node(None, node(None, None));
assert_eq!(balanced_height(&chain()), Some(2));
assert_eq!(balanced_height(&node(None, chain())), None);
// Strane korena su jednako visoke, ali svaka je i sama nagnuta.
assert_eq!(balanced_height(&node(node(None, chain()), node(None, chain()))), None);
```

[Operator ?](pojam:operator-upitnik) prekida proveru čim je odgovor poznat.

## Kako se pravi

**Kad su svi podaci poznati i uređeni**, ravnoteža se dobija sama: koren je srednji element, a levi i desni deo se reše na isti način. To je [podeli pa vladaj](pojam:podeli-pa-vladaj), i na delu je u zadatku [Convert Sorted Array to Binary Search Tree](problem:0108#rekurzija). Dužine dva dela se razlikuju najviše za jedan, pa i visine.

**Kad su uređeni, ali u povezanoj listi**, do srednjeg ne može da se skoči. Četiri načina da se to zaobiđe su u zadatku [Convert Sorted List to Binary Search Tree](problem:0109#zadatak).

**Kad podaci stižu jedan po jedan**, stablo se posle svake izmene popravlja [rotacijama](pojam:rotacija-stabla). To se vidi u [prvom rešenju zadatka 108](problem:0108#rotacije).

## Nije jedina definicija

Razlika visina najviše jedan je uslov AVL stabla, najstarijeg samouravnotežujućeg stabla (1962). Druge strukture imaju drugačije uslove, a sve vode do visine O(log n):

- **Crveno-crno stablo** dozvoljava da najduži put bude do dvaput duži od najkraćeg. Zato može da bude više od AVL stabla, ali se ređe popravlja.
- **B-stablo** ima mnogo brojeva u jednom čvoru, a svi listovi su na istoj dubini. Takav je `BTreeMap` u Rustu.
- **Gomila** je uvek najniža moguća, jer se nivoi pune redom. Nije stablo pretrage, vidi [BinaryHeap](pojam:binaryheap).

Zato u tekstu zadatka uvek proveri šta „uravnoteženo“ znači baš tamo.

## Zamke

- **Uravnoteženo nije isto što i najniže.** Stablo sa 7 čvorova staje u 3 nivoa, a po definiciji sme da ima i 4.
- **Uravnoteženo nije isto što i jednak broj čvorova.** Uslov poredi visine. Levo može da bude 7 čvorova, a desno 2, ako su visine 3 i 2.
- **Ravnoteža ne govori ništa o vrednostima.** Stablo može da bude uravnoteženo, a da nije stablo pretrage, i obrnuto.
- **Odgovor nije jedinstven.** Za iste brojeve postoji više uravnoteženih stabala, pa se rezultat proverava po osobinama, a ne poređenjem sa jednim očekivanim.

## Kada ga ne praviti

Ako se podaci ne menjaju, uređen niz i [binarna pretraga](pojam:binarna-pretraga) daju isti broj koraka, bez ijednog pokazivača. Ako se menjaju, u standardnoj biblioteci postoji `BTreeMap`. Sopstveno uravnoteženo stablo ima smisla tek kad čvor treba da nosi nešto što biblioteka nema, na primer broj elemenata u podstablu.
