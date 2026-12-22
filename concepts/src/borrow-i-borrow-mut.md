---
title: borrow and borrow_mut
summary: Pozajmljuju sadržaj RefCell-a za čitanje ili za izmenu. Pravilo se proverava dok program radi.
related: rc-i-refcell, as-mut-i-as-ref, mem-swap, mem-replace, zivotni-vek, isecak
docs: RefCell::borrow | https://doc.rust-lang.org/std/cell/struct.RefCell.html#method.borrow
docs: RefCell::borrow_mut | https://doc.rust-lang.org/std/cell/struct.RefCell.html#method.borrow_mut
docs: RefCell::try_borrow_mut | https://doc.rust-lang.org/std/cell/struct.RefCell.html#method.try_borrow_mut
docs: Knjiga: unutrašnja promenljivost | https://doc.rust-lang.org/book/ch15-05-interior-mutability.html
---
## Šta rade

`RefCell` čuva vrednost i uz nju beleži ko je trenutno koristi. Do sadržaja se dolazi na dva načina:

- `borrow()` daje pravo **čitanja**. Istovremenih čitanja može da bude koliko god treba.
- `borrow_mut()` daje pravo **izmene**. Dok traje, niko drugi ne sme ni da čita.

```rust
use std::cell::RefCell;

let cell = RefCell::new(vec![1, 2]);

let (a, b) = (cell.borrow(), cell.borrow());
assert_eq!(a.len() + b.len(), 4); // dva čitanja odjednom
drop((a, b));

cell.borrow_mut().push(3); // izmena, kad čitanja više nema
assert_eq!(*cell.borrow(), [1, 2, 3]);
```

Rezultat nije obična referenca, nego čuvar (`Ref` ili `RefMut`). Ponaša se kao referenca, a kad nestane, `RefCell` zabeleži da je pozajmica gotova.

## Kad se pravilo prekrši

Kod običnih referenci kompajler ne dozvoli program. Ovde program prođe prevođenje, a **prekine se u radu**, uz poruku `already borrowed`. Metoda `try_borrow_mut` umesto toga vraća grešku, pa može da se vidi šta se dešava:

```rust
use std::cell::RefCell;

let cell = RefCell::new(5);
let reading = cell.borrow();
assert!(cell.try_borrow_mut().is_err()); // borrow_mut bi ovde prekinuo program
assert!(cell.try_borrow().is_ok()); // još jedno čitanje sme

drop(reading);
assert!(cell.try_borrow_mut().is_ok());
```

## Koliko dugo traje pozajmica

Ovo odlučuje da li će kod raditi. Čuvar sa imenom živi do kraja bloka, a onaj bez imena do kraja naredbe:

```rust
use std::cell::RefCell;

let cell = RefCell::new(5);

// Bez imena: pozajmica se završi na tački-zarezu.
let copy = *cell.borrow();
*cell.borrow_mut() = copy + 1;

// Sa imenom: blok joj ograniči trajanje.
{
    let mut value = cell.borrow_mut();
    *value += 1;
    *value += 1;
}
assert_eq!(*cell.borrow(), 8);
```

Zamka su `match` i `if let`. Čuvar napravljen u njihovom izrazu živi **do kraja celog bloka**:

```rust
use std::cell::RefCell;

let cell = RefCell::new(Some(1));
if let Some(x) = *cell.borrow() {
    assert_eq!(x, 1);
    assert!(cell.try_borrow_mut().is_err()); // čitanje još traje
}

let inside = *cell.borrow(); // prvo prepiši, pa odlučuj
if let Some(x) = inside {
    *cell.borrow_mut() = Some(x + 1); // sada je slobodno
}
assert_eq!(*cell.borrow(), Some(2));
```

Baš zato se u [Morisovom obilasku](problem:0094#moris) desna veza prvo prepiše u promenljivu, pa tek onda grana.

## U stablu

Svaki čvor ima **svoj** `RefCell`. Pozajmica roditelja ne smeta izmeni deteta, pa rekurzija sme da drži ceo put od korena pozajmljen:

```rust
use std::cell::RefCell;
use std::rc::Rc;

struct TreeNode {
    val: i32,
    left: Option<Rc<RefCell<TreeNode>>>,
    right: Option<Rc<RefCell<TreeNode>>>,
}

fn double(spot: &Option<Rc<RefCell<TreeNode>>>) {
    if let Some(node) = spot {
        let mut node = node.borrow_mut();
        node.val *= 2;
        double(&node.left); // drugi čvor, drugi RefCell
        double(&node.right);
    }
}

let leaf = Rc::new(RefCell::new(TreeNode { val: 3, left: None, right: None }));
let root = TreeNode { val: 1, left: Some(leaf.clone()), right: None };
let root = Some(Rc::new(RefCell::new(root)));
double(&root);
assert_eq!(root.unwrap().borrow().val, 2);
assert_eq!(leaf.borrow().val, 6);
```

Problem nastaje tek kad do istog čvora vode dva puta. U zadatku [99](problem:0099#padovi) se zato vrednosti dva čvora menjaju tek pošto je obilazak završen.

## Na šta paziti

- **Zamena dve vrednosti.** `mem::swap` traži dve izmenjive pozajmice odjednom. Sa dva različita čvora radi, a sa istim bi se program prekinuo. `RefCell::swap` menja ceo sadržaj, dakle i decu, a to obično nije namera.
- **Cena.** Svaki `borrow` proveri brojač i promeni ga, a na kraju ga vrati. Malo, ali u uskoj petlji nije nula.
- **Trait `Borrow`.** Uz `use std::borrow::Borrow;` poziv `node.borrow()` nad `Rc` može da znači nešto sasvim drugo, a poruka kompajlera tada zbunjuje. Uvezi samo `std::cell::RefCell`.
- **Nema zamene za razmišljanje.** Ako do greške `already borrowed` dođe, pozajmicu treba skratiti, a ne dodavati još jedan `clone` dok ne prođe.
