---
title: Weak
summary: Veza ka vrednosti u Rc koja ne čini vlasnika: ne drži vrednost u životu, pa krug preko nje ne zadržava memoriju.
related: rc-i-refcell, borrow-i-borrow-mut, mapa-starih-na-nove, preplitanje-kopija, povezana-lista, graf
docs: std::rc::Weak | https://doc.rust-lang.org/std/rc/struct.Weak.html
docs: Rc::downgrade | https://doc.rust-lang.org/std/rc/struct.Rc.html#method.downgrade
docs: Weak::upgrade | https://doc.rust-lang.org/std/rc/struct.Weak.html#method.upgrade
docs: Knjiga: Reference Cycles | https://doc.rust-lang.org/book/ch15-06-reference-cycles.html
---
## Šta radi

[`Rc`](pojam:rc-i-refcell) broji vlasnike, i vrednost se oslobodi kad brojač padne na nulu. Ako dva čvora preko `Rc` pokazuju jedan na drugog, nijednom brojač nikad ne padne na nulu, pa krug ostaje u memoriji do kraja programa.

`Weak` je veza ka istoj vrednosti koja **nije vlasnik**. Broji se posebno (`weak_count`), i ne sprečava oslobađanje. Zato pre upotrebe mora da se pita da li vrednost još postoji:

```rust
use std::rc::{Rc, Weak};

let strong = Rc::new(5);
let weak: Weak<i32> = Rc::downgrade(&strong);
assert_eq!(Rc::strong_count(&strong), 1); // weak se ne računa
assert_eq!(Rc::weak_count(&strong), 1);

assert_eq!(weak.upgrade().map(|v| *v), Some(5)); // još postoji
drop(strong);
assert!(weak.upgrade().is_none()); // poslednji vlasnik je otišao
```

- `Rc::downgrade(&rc)` pravi slabu vezu.
- `weak.upgrade()` vraća `Option<Rc<T>>`: `Some` sa novim vlasnikom dok vrednost postoji, inače `None`.

## Krug bez curenja

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Node {
    next: Option<Rc<RefCell<Node>>>, // vlasnik: lista drži sledeći čvor
    back: Option<Weak<RefCell<Node>>>, // samo pokazuje
}

let first = Rc::new(RefCell::new(Node { next: None, back: None }));
let second = Rc::new(RefCell::new(Node { next: None, back: None }));
first.borrow_mut().next = Some(Rc::clone(&second));
second.borrow_mut().back = Some(Rc::downgrade(&first)); // krug 1 -> 2 -> 1

let probe = Rc::downgrade(&second);
drop((first, second));
assert!(probe.upgrade().is_none()); // sve je oslobođeno
```

Da je `back` bio `Rc`, poslednja provera bi pala: drugi čvor bi držao prvi, a prvi drugi.

Pravilo je: **vlasništvo ide u jednom smeru** (od korena, ili niz listu), a sve ostale veze su `Weak`. Tako je napravljen čvor u zadatku [Copy List with Random Pointer](problem:0138#zadatak): `next` je `Rc`, a `random` je `Weak`, jer `random` sme da pokazuje unazad, pa i na sam čvor.

## Adresa bez dizanja brojača

`Weak::as_ptr` vraća adresu vrednosti bez `upgrade`, dakle bez menjanja ijednog brojača. To je dobar ključ za [mapu starih na nove](pojam:mapa-starih-na-nove): `Rc::as_ptr` originala i `Weak::as_ptr` veze ka njemu daju istu adresu.

```rust
use std::rc::Rc;

let node = Rc::new(String::from("čvor"));
let weak = Rc::downgrade(&node);
assert_eq!(weak.as_ptr(), Rc::as_ptr(&node));
```

Uporedi [mapu po adresi](problem:0138#mapa) i [uređene adrese](problem:0138#adrese) u zadatku 138.

## Kada ne pomaže

- **Kad nema drugog vlasnika.** Ako na vrednost pokazuju samo slabe veze, ona nestaje odmah. U grafu bez jasnog smera vlasništva (kao u zadatku [Clone Graph](problem:0133#zadatak)) nema prirodnog izbora ko drži koga. Tada je jednostavnije čuvati sve čvorove u jednom nizu i vezivati ih indeksima.
- **Kad se `upgrade` radi u svakom koraku.** Svaki uspešan `upgrade` poveća i posle smanji brojač. Za samo poređenje adresa to nije potrebno.

## Na šta paziti

- `upgrade` može da vrati `None`. Ako po zamisli strukture to ne može da se desi, `unwrap` je u redu, ali neka to bude svesna odluka.
- `Weak::new()` pravi slabu vezu ni ka čemu; `upgrade` nad njom uvek daje `None`.
- `Weak` se ne može porediti sa `==`. Za „isti čvor“ služi `Weak::ptr_eq`, ili poređenje adresa iz `as_ptr`.
- Memorija samog `Rc` bloka (brojači) ostaje zauzeta dok postoji i jedna slaba veza, iako je vrednost u njemu već oslobođena.
