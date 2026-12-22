---
title: Tree traversal
serbian: Obilazak stabla
summary: Poseti svaki čvor tačno jednom. Redosled (pre, između, posle dece, ili po nivoima) bira se prema pitanju.
related: binarno-stablo, binarno-stablo-pretrage, morisov-obilazak, od-dece-ka-roditelju, pretraga-u-dubinu, pretraga-u-sirinu, rekurzija, stek, vecdeque, obilazak-po-nivoima, stablo-iz-obilazaka
---
## Četiri redosleda

Kroz niz se ide sleva nadesno i tu nema izbora. Kod stabla izbor postoji: kad se uđe u čvor, može prvo da se obradi on, pa deca, ili obrnuto. Za stablo sa korenom 1, decom 2 i 3, i decom 4 i 5 čvora 2:

```niz
preorder: čvor, levo, desno  | {1} 2 4 5 3
inorder: levo, čvor, desno   | 4 2 5 {1} 3
postorder: levo, desno, čvor | 4 5 2 3 {1}
po nivoima                   | {1} 2 3 4 5
```

Engleska imena govore gde je **čvor** u odnosu na svoju decu: *pre* ispred, *in* između, *post* iza. Levo podstablo je u sva tri uvek pre desnog.

## Prva tri su ista funkcija

Razlikuju se samo po tome gde stoji jedan red.

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

#[derive(Default)]
struct Orders {
    pre: Vec<i32>,
    inorder: Vec<i32>,
    post: Vec<i32>,
}

fn visit(spot: &Option<Box<Node>>, out: &mut Orders) {
    let Some(node) = spot else { return };
    out.pre.push(node.val); // pre oba deteta
    visit(&node.left, out);
    out.inorder.push(node.val); // između
    visit(&node.right, out);
    out.post.push(node.val); // posle oba
}

let node = |val, left, right| Some(Box::new(Node { val, left, right }));
let leaf = |val| node(val, None, None);

let root = node(1, node(2, leaf(4), leaf(5)), leaf(3));
let mut out = Orders::default();
visit(&root, &mut out);
assert_eq!(out.pre, [1, 2, 4, 5, 3]);
assert_eq!(out.inorder, [4, 2, 5, 1, 3]);
assert_eq!(out.post, [4, 5, 2, 3, 1]);
```

Sva tri su [pretraga u dubinu](pojam:pretraga-u-dubinu). Kroz stablo se ide istim putem, a menja se samo trenutak u kom se čvor zapisuje.

## Koji kada

- **Preorder:** kad dete zavisi od onog iznad njega. Primer su granice koje se prenose naniže u zadatku [98](problem:0098#granice), ili kopiranje stabla, gde prvo mora da postoji roditelj.
- **Inorder:** kad je stablo [stablo pretrage](pojam:binarno-stablo-pretrage). Vrednosti tada izlaze uređene.
- **Postorder:** kad odgovor za čvor zavisi od odgovora za decu. Primeri su visina, zbir podstabla i oslobađanje memorije. Vidi [Od dece ka roditelju](pojam:od-dece-ka-roditelju).
- **Po nivoima:** kad je pitanje o udaljenosti od korena, ili se traži najbliži list.

## Bez rekurzije: stek

Rekurzija pamti gde treba da se vrati. To isto može da radi i [stek](pojam:stek) u našoj funkciji. Za inorder: silazi se levo dokle može i usput se čvorovi ostavljaju na steku. Kad levo više nema ničega, skine se jedan sa steka, zapiše, i pređe se na njegovo desno dete.

```rust
# struct Node { val: i32, left: Option<Box<Node>>, right: Option<Box<Node>> }
fn inorder(root: &Option<Box<Node>>) -> Vec<i32> {
    let (mut out, mut stack) = (Vec::new(), Vec::new());
    let mut current = root.as_deref();
    loop {
        while let Some(node) = current {
            stack.push(node);
            current = node.left.as_deref();
        }
        let Some(node) = stack.pop() else { return out };
        out.push(node.val);
        current = node.right.as_deref();
    }
}
# let leaf = |val| Some(Box::new(Node { val, left: None, right: None }));
let root = Some(Box::new(Node { val: 2, left: leaf(1), right: leaf(3) }));
assert_eq!(inorder(&root), [1, 2, 3]);
```

Na steku nikad nema više od h čvorova, gde je h visina. Vidi se na delu u zadatku [94](problem:0094#stek).

## Po nivoima: red

Ovde čvor koji je prvi otkriven mora i prvi da se obradi, pa umesto steka dolazi red, [VecDeque](pojam:vecdeque). To je [pretraga u širinu](pojam:pretraga-u-sirinu), a o načinima, zamkama i memoriji opširnije piše na stranici [Obilazak po nivoima](pojam:obilazak-po-nivoima).

```rust
# struct Node { val: i32, left: Option<Box<Node>>, right: Option<Box<Node>> }
use std::collections::VecDeque;

fn levels(root: &Option<Box<Node>>) -> Vec<Vec<i32>> {
    let mut queue: VecDeque<&Node> = root.as_deref().into_iter().collect();
    let mut out = Vec::new();
    while !queue.is_empty() {
        // U redu je tačno jedan nivo. Njegova dužina se pročita pre petlje,
        // jer se u petlji već dodaje sledeći nivo.
        let mut level = Vec::new();
        for _ in 0..queue.len() {
            let node = queue.pop_front().unwrap();
            level.push(node.val);
            queue.extend(node.left.as_deref());
            queue.extend(node.right.as_deref());
        }
        out.push(level);
    }
    out
}
# let leaf = |val| Some(Box::new(Node { val, left: None, right: None }));
let root = Some(Box::new(Node { val: 2, left: leaf(1), right: leaf(3) }));
assert_eq!(levels(&root), [vec![2], vec![1, 3]]);
```

## Cena

| Način | Vreme | Memorija |
|---|---|---|
| rekurzija | O(n) | O(h) na stack-u programa |
| sopstveni stek | O(n) | O(h) na heap-u |
| red, po nivoima | O(n) | O(širina), najviše oko n / 2 |
| [Morisov obilazak](pojam:morisov-obilazak) | O(n) | O(1) |

Brže od O(n) ne može, jer svaki čvor mora da se poseti.

## Na šta paziti

- **Spajanje nizova.** Ako svaki poziv vraća svoj `Vec`, a roditelj ih spaja, isti brojevi se prepisuju na svakom nivou. Kod lanca je to O(n²). Bolje je da svi pozivi dopisuju u jedan niz.
- **Lanac.** Za duboko stablo rekurzija može da prepuni stack. Tada pomaže sopstveni stek, jer hip ima mnogo više mesta.
- **Rani izlaz.** Kad obilazak sme da stane čim nađe odgovor, i pozivi iznad moraju to da saznaju. Vraćanje `bool` uz `&&` to rešava samo od sebe.
