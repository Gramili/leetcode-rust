---
title: Binary tree
serbian: Binarno stablo
summary: Čvorovi od kojih svaki ima najviše dva deteta, levo i desno. Prirodan oblik za podatke koji se granaju.
related: binarno-stablo-pretrage, obilazak-stabla, od-dece-ka-roditelju, morisov-obilazak, rc-i-refcell, rekurzija, povezana-lista, pretraga-u-dubinu, pretraga-u-sirinu, stablo-sa-vise-dece, trie, uravnotezeno-stablo
---
## Šta je

[Povezana lista](pojam:povezana-lista) ima čvorove od kojih svaki zna za jednog sledećeg. Binarno stablo je isto to, samo svaki čvor zna za **dva**: levo i desno dete. Bilo koje od njih može da nedostaje.

- **Koren** je čvor na vrhu, jedini bez roditelja. Od njega sve počinje, i dovoljno je pamtiti samo njega.
- **List** je čvor bez dece.
- **Podstablo** čvora čine on i svi ispod njega. I samo je ispravno stablo, i na tome počiva skoro svaki postupak nad stablima.
- **Visina** h je broj čvorova na najdužem putu od korena do lista.

Kad čvor sme da ima koliko god dece, to je [N-ary tree](pojam:stablo-sa-vise-dece).

Levo i desno dete nisu isto. Koren 1 sa levim detetom 2 i koren 1 sa desnim detetom 2 su dva različita stabla.

## Kako izgleda u Rustu

Najjednostavniji zapis je isti kao kod liste: čvor poseduje svoju decu kroz `Box`.

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

fn leaf(val: i32) -> Option<Box<Node>> {
    Some(Box::new(Node { val, left: None, right: None }))
}

//     1
//    / \
//   2   3
let root = Node { val: 1, left: leaf(2), right: leaf(3) };
assert_eq!(root.left.as_ref().unwrap().val, 2);
assert_eq!(root.right.as_ref().unwrap().val, 3);
```

LeetCode koristi drugačiji zapis, `Option<Rc<RefCell<TreeNode>>>`. Tada isti čvor može da ima više vlasnika i može da se menja kroz svakog od njih. Cena je duži kod i dve provere više. Zašto baš tako, objašnjeno je na stranici [Rc i RefCell](pojam:rc-i-refcell).

## Zapis po nivoima

Testovi na LeetCode-u stablo pišu kao niz: nivo po nivo, sleva nadesno, a `null` znači da na tom mestu nema čvora. Deca praznog mesta se **ne pišu**.

```niz
[1, null, 2, 3] | 1:koren _:levo 2:desno 3:levo
```

Prazno mesto je levo od jedinice, a dvojka desno. Ovde je najlakše pogrešiti: trojka je dete dvojke, a ne praznog mesta. Zato formula „deca čvora i su na mestima 2i + 1 i 2i + 2“ za ovaj zapis **ne važi**. Važi samo kad je stablo potpuno, kao kod gomile u [BinaryHeap](pojam:binaryheap).

## Rekurzija je prirodan oblik

Stablo je definisano pomoću manjih stabala, pa su takvi i postupci. Pitanje za celo stablo se postavi za levo i za desno podstablo, a dva odgovora se spoje.

```rust
# struct Node { left: Option<Box<Node>>, right: Option<Box<Node>> }
fn count(spot: &Option<Box<Node>>) -> usize {
    match spot {
        None => 0,
        Some(node) => 1 + count(&node.left) + count(&node.right),
    }
}

fn height(spot: &Option<Box<Node>>) -> usize {
    match spot {
        None => 0,
        Some(node) => 1 + height(&node.left).max(height(&node.right)),
    }
}

let leaf = || Some(Box::new(Node { left: None, right: None }));
let root = Some(Box::new(Node { left: leaf(), right: None }));
assert_eq!(count(&root), 2);
assert_eq!(height(&root), 2);
assert_eq!(height(&None), 0);
```

Funkcija prima **mesto** (`Option`), a ne čvor. Tako je prazno stablo običan slučaj, i pre svakog poziva ne mora da se pita da li dete postoji. Redosled u kom deca odgovaraju pre roditelja ima i svoju stranicu: [Od dece ka roditelju](pojam:od-dece-ka-roditelju).

## Visina odlučuje

Put od korena do lista prolazi kroz najviše h čvorova. Zato se cena mnogih postupaka izražava preko visine, a ona jako zavisi od oblika:

| Oblik | Visina za n čvorova | Za n = 10.000 |
|---|---|---|
| uravnoteženo | oko log₂ n | 14 |
| lanac (svako ima jedno dete) | n | 10.000 |

Lanac je dozvoljeno stablo. Kod njega rekurzija ide u dubinu 10.000, i svaki poziv zauzima deo stack-a programa. To je razlog da se uz memoriju O(h) uvek zapitamo: koliko h sme da bude?

## Na šta paziti

- **Čvor sa jednim detetom nije list.** Kod najkraćeg puta do lista se to često previdi: prazno mesto pored jedinog deteta ne znači da je put završen.
- **Prazno stablo.** Kad zadatak dozvoljava nula čvorova, koren je `None`.
- **Vrednosti mogu da se ponavljaju.** Dva čvora su isti čvor samo ako im je ista adresa, a ne ako im je ista vrednost.
- **Oslobađanje je rekurzivno.** Kad koren nestane, oslobađa decu, ona svoju decu, i tako dalje. Lanac od milion čvorova može da prepuni stack i bez ijedne naše rekurzivne funkcije.

## Gde se vidi

Najosnovniji posao je posetiti sve čvorove tačno jednom, i o tome govori [Obilazak stabla](pojam:obilazak-stabla). Na delu je u zadatku [Binary Tree Inorder Traversal](problem:0094#rekurzija). Kad su vrednosti još i uređene, dobija se [binarno stablo pretrage](pojam:binarno-stablo-pretrage).
