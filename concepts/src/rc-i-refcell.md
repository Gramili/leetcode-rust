---
title: Rc and RefCell
summary: Rc daje više vlasnika istoj vrednosti, a RefCell dozvoljava izmenu kroz deljenu referencu.
related: borrow-i-borrow-mut, option-box, clone, binarno-stablo, as-mut-i-as-ref, zivotni-vek
docs: std::rc::Rc | https://doc.rust-lang.org/std/rc/struct.Rc.html
docs: std::cell::RefCell | https://doc.rust-lang.org/std/cell/struct.RefCell.html
docs: Knjiga: Rc | https://doc.rust-lang.org/book/ch15-04-rc.html
docs: Knjiga: RefCell | https://doc.rust-lang.org/book/ch15-05-interior-mutability.html
---
## Šta radi

U Rustu svaka vrednost ima **jednog** vlasnika, a dok je neko menja, niko drugi ne sme da je gleda. Ova dva tipa svaki popuštaju po jedno od ta dva pravila:

- `Rc<T>` (*reference counted*) dozvoljava **više vlasnika**. Vrednost se oslobodi kad nestane poslednji.
- `RefCell<T>` dozvoljava **izmenu kroz običnu referencu** `&`. Pravilo „jedan menja ili više čita“ i dalje važi, ali se proverava dok program radi.

LeetCode ih koristi zajedno za čvor stabla: `Option<Rc<RefCell<TreeNode>>>`. Čita se spolja ka unutra: možda postoji | čvor sa više vlasnika | čiji sadržaj može da se menja.

## Rc: brojač vlasnika

```rust
use std::rc::Rc;

let first = Rc::new(String::from("zajedničko"));
assert_eq!(Rc::strong_count(&first), 1);

let second = Rc::clone(&first); // isto što i first.clone()
assert_eq!(Rc::strong_count(&first), 2);
assert!(Rc::ptr_eq(&first, &second)); // isti komad memorije

drop(first);
assert_eq!(*second, "zajedničko"); // drugi vlasnik je i dalje tu
assert_eq!(Rc::strong_count(&second), 1);
```

Najvažnije: `clone` nad `Rc` **ne kopira sadržaj**. Samo poveća brojač i napravi još jednu strelicu ka istom mestu. Zato je jeftin ma koliko vrednost bila velika, ali nije besplatan: brojač se i poveća i kasnije smanji, a za to mora da se priđe memoriji.

```niz
posle clone | first -> {sadržaj}:brojač
isti komad memorije | second -> {sadržaj}:brojač
```

Na slici je isti sadržaj nacrtan dvaput, a u memoriji postoji jednom, sa brojačem 2.

## Isti tekst na dva mesta: Rc<str>

Kad isti tekst treba da bude i ključ mape i polje u nekoj drugoj strukturi, dva `String`-a su dve kopije. `Rc<str>` čuva tekst jednom, zajedno sa brojačem, a obe strukture su mu vlasnici:

```rust
use std::collections::HashMap;
use std::rc::Rc;

let key: Rc<str> = Rc::from(String::from("hello")); // tekst se ovde prepiše
let mut places: HashMap<Rc<str>, usize> = HashMap::new();
let mut names: Vec<Rc<str>> = Vec::new();
places.insert(Rc::clone(&key), 0); // samo brojač
names.push(key);

assert_eq!(places.get("hello"), Some(&0)); // traži se običnim &str
assert_eq!(Rc::strong_count(&names[0]), 2);
```

Tekst u `Rc<str>` ne može da raste ni da se menja, što ključu mape i odgovara. Na delu je u zadatku [All O'one Data Structure](problem:0432#blokovi).

## RefCell: provera pri izvršavanju

`Rc` svima daje samo čitanje, jer bi dva vlasnika inače mogla istovremeno da menjaju istu vrednost. `RefCell` to rešava tako što broji ko trenutno gleda, a ko menja:

```rust
use std::cell::RefCell;
use std::rc::Rc;

let shared = Rc::new(RefCell::new(5));
let other = shared.clone();

*other.borrow_mut() += 1; // menja se kroz jednog vlasnika...
assert_eq!(*shared.borrow(), 6); // ...a vidi se kroz drugog
```

Metode `borrow` i `borrow_mut`, i greška koju prave kad se preklope, imaju svoju stranicu: [borrow i borrow_mut](pojam:borrow-i-borrow-mut).

## Čvor stabla

```rust
use std::cell::RefCell;
use std::rc::Rc;

struct TreeNode {
    val: i32,
    left: Option<Rc<RefCell<TreeNode>>>,
    right: Option<Rc<RefCell<TreeNode>>>,
}

let leaf = Rc::new(RefCell::new(TreeNode { val: 2, left: None, right: None }));
let root = TreeNode { val: 1, left: Some(leaf.clone()), right: None };

// Čvor se menja iako je stablo pozajmljeno samo za čitanje.
leaf.borrow_mut().val = 7;
assert_eq!(root.left.as_ref().unwrap().borrow().val, 7);
assert_eq!(root.val, 1);
assert!(root.right.is_none());
```

Za obično stablo je jednostavnije `Option<Box<TreeNode>>`, jer svaki čvor ima tačno jednog roditelja. Deljeno vlasništvo zaista treba tek kad na čvor pokazuje još neko: zapamćen prethodnik u obilasku, veza ka roditelju, ili nit u [Morisovom obilasku](pojam:morisov-obilazak).

## Ne kopirati bez potrebe

Za čitanje je dovoljna referenca na mesto. Ove dve funkcije rade isto, ali prva ne dira nijedan brojač:

```rust
# use std::cell::RefCell;
# use std::rc::Rc;
# struct TreeNode { left: Option<Rc<RefCell<TreeNode>>>, right: Option<Rc<RefCell<TreeNode>>> }
type Link = Option<Rc<RefCell<TreeNode>>>;

fn count(spot: &Link) -> usize {
    let Some(node) = spot else { return 0 };
    let node = node.borrow();
    1 + count(&node.left) + count(&node.right)
}

fn count_cloning(spot: Link) -> usize {
    let Some(node) = spot else { return 0 };
    let (left, right) = (node.borrow().left.clone(), node.borrow().right.clone());
    1 + count_cloning(left) + count_cloning(right)
}

let leaf = || Some(Rc::new(RefCell::new(TreeNode { left: None, right: None })));
let root = Some(Rc::new(RefCell::new(TreeNode { left: leaf(), right: leaf() })));
assert_eq!(count(&root), 3);
assert_eq!(count_cloning(root), 3);
```

U petlji je `clone` često neizbežan, jer pozajmica `borrow()` ne sme da nadživi čvor iz kog je uzeta. Uporedi rekurziju i stek u zadatku [94](problem:0094#poredjenje).

## Na šta paziti

- **Krug se nikad ne oslobodi.** Ako dva `Rc` pokazuju jedan na drugog, nijednom brojač ne padne na nulu. Za vezu unazad, na primer ka roditelju, služi `Weak`, koji se ne računa kao vlasnik.
- **Oslobađanje je rekurzivno.** Nestanak korena oslobađa decu, a ona svoju decu. Za vrlo dug lanac to može da prepuni stack.
- **Samo jedna nit.** `Rc` i `RefCell` ne mogu da se dele među nitima programa. Tamo su im parnjaci `Arc` i `Mutex`.
- **Poređenje `==`** nad `Rc` poredi sadržaj, pa kod čvora stabla poredi cela podstabla. Da li je to **isti čvor** pita `Rc::ptr_eq`.
