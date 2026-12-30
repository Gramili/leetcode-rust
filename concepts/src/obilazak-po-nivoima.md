---
title: Level-order traversal
serbian: Obilazak po nivoima
summary: Prvo koren, pa sva njegova deca, pa sva njihova. Ceo nivo se obradi pre nego što se siđe na sledeći.
related: obilazak-stabla, pretraga-u-sirinu, pretraga-u-dubinu, binarno-stablo, vecdeque, mem-swap, grupisanje-uzastopnih, stablo-sa-vise-dece
---
## Šta je nivo

Nivo čvora je broj koraka od korena do njega. Koren je na nivou 0, njegova deca na nivou 1, unuci na nivou 2. Obilazak po nivoima (engleski: *level-order traversal*) daje čvorove baš tim redom, a unutar nivoa sleva nadesno. Za stablo sa korenom 5, decom 3 i 8, i unucima 1, 6 i 9:

```niz
nivo 0 | {5}
nivo 1 | 3 8
nivo 2 | 1 6 9
```

Teškoća je u tome što susedi na nivou nisu povezani. Čvor 1 je dete trojke, a 6 dete osmice, i ni jedan ne zna za drugog. Obilazak zato mora negde da čuva ceo nivo, ili da čvorove poseti drugim redom i svaki zapiše u pravu pregradu.

Za **šta** se koristi: najkraći put od korena do nečega, ispis hijerarhije po spratovima, najplići list, širina stabla, i svaki posao u kom roditelji moraju da budu gotovi pre dece.

## Dva niza

Najpreglednije je da svaki nivo ima svoj niz. Jedan se čita, u drugi se skupljaju deca, a na kraju nivoa zamene uloge:

```niz
čita se nivo 1 | [3] 8 -> 1
               | [8] -> 1 6 9
zamena         | (1) (6) (9) -> _
```

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

fn levels(root: &Option<Box<Node>>) -> Vec<Vec<i32>> {
    let mut current: Vec<&Node> = root.as_deref().into_iter().collect();
    let mut next = Vec::new();
    let mut out = Vec::new();
    while !current.is_empty() {
        out.push(current.iter().map(|node| node.val).collect());
        for node in current.drain(..) {
            next.extend(node.left.as_deref());
            next.extend(node.right.as_deref());
        }
        std::mem::swap(&mut current, &mut next);
    }
    out
}

let node = |val, left, right| Some(Box::new(Node { val, left, right }));
let leaf = |val| node(val, None, None);
let root = node(5, node(3, leaf(1), None), node(8, leaf(6), leaf(9)));
assert_eq!(levels(&root), [vec![5], vec![3, 8], vec![1, 6, 9]]);
assert!(levels(&None).is_empty());
```

[mem::swap](pojam:mem-swap) menja samo dva mala zapisa, pa se memorija oba niza koristi iznova na svakom nivou. Na delu je u zadatku [102](problem:0102#dva-niza).

## Jedan red i brojanje

Isti redosled daje i [red](pojam:vecdeque): čvor izađe sa početka, a njegova deca stanu na kraj. To je [pretraga u širinu](pojam:pretraga-u-sirinu), primenjena na stablo. Pošto stablo nema krugova, spisak već viđenih čvorova nije potreban.

Red sam ne kaže gde se nivo završava. Za to služi jedno zapažanje: kad se nivo d skine do kraja, u redu je **tačno** nivo d + 1. Zato se dužina reda pročita pre nivoa, i skine se baš toliko čvorova.

```rust
use std::collections::VecDeque;

// Deca su data kao spisak: children[i] su deca čvora i.
let children = [vec![1, 2], vec![3], vec![4, 5], vec![], vec![], vec![]];
let mut queue = VecDeque::from([0]);
let mut widths = Vec::new();
while !queue.is_empty() {
    let count = queue.len(); // pre petlje, jer u njoj ulaze deca
    for _ in 0..count {
        let Some(at) = queue.pop_front() else { break };
        queue.extend(&children[at]);
    }
    widths.push(count);
}
assert_eq!(widths, [1, 2, 3]);
```

Primer pokazuje i da postupak nije vezan za **binarno** stablo: čvor sme da ima koliko god dece, kao u zadatku [429](problem:0429#red). Za binarno stablo je scena sa redom u zadatku [102](problem:0102#red).

## Rekurzija koja nosi dubinu

Čvorovi ne moraju da se posete po nivoima da bi se po nivoima **zapisali**. Običan obilazak u dubinu prosleđuje dubinu kao parametar, i svaku vrednost upiše u red njenog nivoa:

```rust
# struct Node { val: i32, left: Option<Box<Node>>, right: Option<Box<Node>> }
fn visit(spot: &Option<Box<Node>>, depth: usize, out: &mut Vec<Vec<i32>>) {
    let Some(node) = spot else { return };
    if depth == out.len() {
        out.push(Vec::new()); // prvi čvor na ovoj dubini
    }
    out[depth].push(node.val);
    visit(&node.left, depth + 1, out);
    visit(&node.right, depth + 1, out);
}
# let node = |val, left, right| Some(Box::new(Node { val, left, right }));
# let leaf = |val| node(val, None, None);
let root = node(5, node(3, leaf(1), None), node(8, leaf(6), leaf(9)));
let mut out = Vec::new();
visit(&root, 0, &mut out);
assert_eq!(out, [vec![5], vec![3, 8], vec![1, 6, 9]]);
```

Tačno je zato što se levo podstablo uvek obiđe pre desnog, pa u svaki red levlji čvor stigne prvi. Ovo važi samo za **zapisivanje**. Kad obrada nivoa zavisi od toga da je prethodni ceo gotov, ili kad se sme stati na prvom pogotku, potreban je pravi obilazak po nivoima. Korak po korak je u zadatku [102](problem:0102#rekurzija).

## Koliko memorije

| Način | Šta pamti | Lanac od n | Potpuno stablo od n |
|---|---|---|---|
| dva niza | dva susedna nivoa | 2 čvora | oko 3n / 4 |
| red | delove dva susedna nivoa | 1 čvor | oko n / 2 |
| rekurzija | put od korena | n poziva | oko log₂ n poziva |

Vreme je u sva tri slučaja O(n). Za duboka stabla su bezbedniji nizovi, jer su na heap-u, a za vrlo široka rekurzija troši manje.

## Drugačiji redosled ispisa

Kad se nivoi jednom skupe, lako se menja i smer:

- **Cik-cak:** svaki drugi nivo zdesna nalevo. Menja se samo upis, a obilazak ostaje isti. Zadatak [103](problem:0103#obrtanje) pokazuje četiri načina.
- **Odozdo naviše:** poslednji nivo prvi. Najjednostavnije je da se na kraju obrne spisak nivoa, kao u zadatku [107](problem:0107#obrtanje).
- **Pogled sa strane:** sa svakog nivoa samo poslednji čvor, kao u zadatku [199](problem:0199#nivoi). Pošto se traži samo jedan po nivou, tu se isplati i [pretraga u dubinu koja prvo ide desno](problem:0199#desno-prvo): prvi koji stigne na nivo je baš taj.

## Na šta paziti

- **Dužina reda se menja u petlji.** Uslov `while i < queue.len()` nikad ne stigne do granice nivoa, jer deca stalno ulaze.
- **Prazna mesta se ne broje.** Ako u red uđu i ona, dužina više nije širina nivoa, a na kraju ostane jedan prazan nivo viška.
- **Prazno stablo nema nijedan nivo.** Rezultat je prazan spisak, a ne spisak sa jednim praznim nivoom.
- **Nivo se broji od korena, a ne od lista.** List može da bude na bilo kom nivou, pa se „poslednji nivo“ ne dobija brojanjem koraka od čvora do lista ispod njega.
