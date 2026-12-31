---
title: Structural sharing
serbian: Zajednički delovi
summary: Nova struktura se ne pravi od kopija, nego pokazuje na već postojeće delove. Štedi vreme i memoriju, ali samo dok se ništa ne menja.
related: rc-i-refcell, clone, memoizacija, dp-po-intervalima, povezana-lista
---
## Čemu služi

Nekad treba napraviti mnogo struktura koje se međusobno malo razlikuju: sva stabla sa istim brojevima, sve verzije jednog spiska, svaki korak neke igre. Ako se svaka napravi cela, najveći deo posla je prepisivanje onoga što već postoji.

Drugi način je da se nov deo napravi samo tamo gde se nešto razlikuje, a za ostalo se pokaže na **postojeće** delove. Dve strukture tada imaju zajednički rep, ili zajedničko podstablo. U knjigama se to zove *structural sharing*.

## Najprostiji primer: zajednički rep

Lista je čvor i ostatak liste. Ostatku je svejedno ko sve pokazuje na njega:

```rust
use std::rc::Rc;

struct Node {
    val: i32,
    next: Option<Rc<Node>>,
}

fn to_vec(mut at: &Option<Rc<Node>>) -> Vec<i32> {
    let mut out = Vec::new();
    while let Some(node) = at {
        out.push(node.val);
        at = &node.next;
    }
    out
}

let tail = Some(Rc::new(Node { val: 3, next: None }));
let tail = Some(Rc::new(Node { val: 2, next: tail }));

// Dve liste, a čvorovi 2 i 3 postoje samo jednom.
let one = Some(Rc::new(Node { val: 1, next: tail.clone() }));
let nine = Some(Rc::new(Node { val: 9, next: tail.clone() }));

assert_eq!(to_vec(&one), [1, 2, 3]);
assert_eq!(to_vec(&nine), [9, 2, 3]);
// Vlasnika čvora 2 je troje: tail, one i nine.
assert_eq!(Rc::strong_count(tail.as_ref().unwrap()), 3);
```

Ukupno ima šest mesta u listama, a čvorova je četiri. Da je rep imao milion čvorova, druga lista bi i dalje koštala samo jedan.

Deljenje ide **samo od kraja**. Dve liste ne mogu da dele početak, a da im se krajevi razlikuju, jer čvor ima jednu vezu ka sledećem. Kod stabla važi isto: deli se celo podstablo, od nekog čvora pa naniže.

## Stabla od gotovih podstabala

Kod stabla se najviše dobija kad se svako levo podstablo spaja sa svakim desnim. Od dva leva i tri desna nastaje šest stabala, a novih čvorova je samo šest, po jedan koren:

```rust
use std::rc::Rc;

#[derive(Clone)]
struct Tree(Option<Rc<(Tree, i32, Tree)>>);

fn size(tree: &Tree) -> usize {
    tree.0.as_ref().map_or(0, |node| 1 + size(&node.0) + size(&node.2))
}
fn join(left: &Tree, val: i32, right: &Tree) -> Tree {
    Tree(Some(Rc::new((left.clone(), val, right.clone()))))
}

let empty = Tree(None);
let one = join(&empty, 1, &empty);
let lefts = [join(&one, 2, &empty), join(&empty, 1, &join(&empty, 2, &empty))];
let rights = [5, 6, 7].map(|val| join(&empty, val, &empty));

let mut all = Vec::new();
for left in &lefts {
    for right in &rights {
        all.push(join(left, 4, right));
    }
}

assert_eq!(all.len(), 6);
// Svako izgleda kao celo stablo od četiri čvora...
assert!(all.iter().all(|tree| size(tree) == 4));
// ...ali prva tri imaju isto levo podstablo, a ne jednaka.
let left_of = |i: usize| all[i].0.as_ref().unwrap().0.0.as_ref().unwrap();
assert!(Rc::ptr_eq(left_of(0), left_of(1)));
assert!(!Rc::ptr_eq(left_of(0), left_of(3)));
```

Na tome počiva [izabrano rešenje](problem:0095#deljenje) zadatka [Unique Binary Search Trees II](problem:0095). Za n = 8 je u rezultatu 1430 stabala od po osam čvorova, dakle 11.440 mesta, a različitih čvorova je samo 2974.

## Veza sa pamćenjem

Tabela u [dinamičkom programiranju](pojam:dinamicko-programiranje) obično čuva brojeve, i pročitan broj se jednostavno prepiše. Kad su u tabeli cele strukture, postavlja se pitanje šta znači „pročitati“ ih:

- ako se pri svakom čitanju kopiraju, pamćenje štedi računanje, ali ne i prepisivanje;
- ako se dele, čitanje je besplatno, ma koliko struktura bila velika.

Drugi oblik radi samo ako je zapamćeni deo **baš isti**. Stabla sa brojevima 4–6 i 1–3 imaju isti oblik, ali različite brojeve, pa ne mogu da se dele. Zato [rešenje koje pamti samo oblike](problem:0095#broj_cvorova) mora da kopira.

## Cena: izmena se vidi svuda

Dok se strukture samo čitaju, niko ne može da primeti da su im delovi zajednički. Čim se jedna promeni, promene se i sve ostale koje taj deo sadrže:

```rust
use std::cell::RefCell;
use std::rc::Rc;

let leaf = Rc::new(RefCell::new(1));
let first = vec![leaf.clone()];
let second = vec![leaf.clone()];

*first[0].borrow_mut() = 99;
assert_eq!(*second[0].borrow(), 99); // a menjano je samo prvo
```

U Rustu ovo mora da se traži: potreban je `RefCell` ili nešto slično. Sa samim `Rc` izmena deljene vrednosti ne može da se prevede:

```rust,compile_fail
use std::rc::Rc;

let mut shared = Rc::new(vec![1, 2, 3]);
let other = shared.clone();
shared.push(4); // greška: kroz Rc se vrednost samo čita
```

Kod LeetCode zadataka je tip čvora unapred zadat i sadrži `RefCell`, pa prevodilac na ovu zamku ne upozorava.

## Kopija tek pri izmeni

Postoji i sredina: deliti dok se čita, a kopirati kad neko zatraži izmenu. To radi `Rc::make_mut`. Ako je vlasnik samo jedan, menja na mestu, a ako ih je više, prvo napravi kopiju za onoga ko menja:

```rust
use std::rc::Rc;

let mut mine = Rc::new(vec![1, 2, 3]);
let yours = mine.clone(); // samo još jedan vlasnik

Rc::make_mut(&mut mine).push(4); // tek ovde se kopira
assert_eq!(*mine, [1, 2, 3, 4]);
assert_eq!(*yours, [1, 2, 3]);

let before = Rc::as_ptr(&mine);
Rc::make_mut(&mut mine).push(5); // sada je vlasnik jedan, nema kopije
assert_eq!(Rc::as_ptr(&mine), before);
```

Kod stabla se pri takvoj izmeni kopiraju samo čvorovi od korena do izmenjenog mesta, a sve sa strane ostaje zajedničko. Tako rade strukture koje čuvaju sve svoje ranije verzije.

Korak po korak, sa brojačima i blokovima: [Rc::make_mut and copy on write](celina:memory/rc_make_mut).

## Kada ne pomaže

- **Rezultat će se menjati.** Tada svako treba da ima svoju kopiju, i ušteda nestaje.
- **Delovi su mali.** Za `i32` je pokazivač veći od samog broja. Kopija je jeftinija od brojanja vlasnika.
- **Struktura ima veze ka roditelju.** Čvor sa jednim poljem za roditelja ne može da visi u dva stabla.
- **Podaci su u jednom komadu memorije.** `Vec` se ne može sastaviti od dva postojeća bez prepisivanja.

## Zamke

- **Brojanje čvorova.** Obilazak strukture sa zajedničkim delovima prolazi isti čvor više puta. Vreme obilaska zavisi od broja mesta, a ne od broja čvorova u memoriji.
- **Jednako nije isto.** `==` poredi sadržaj, a `Rc::ptr_eq` adresu. Tek druga provera kaže da li je deo zaista zajednički.
- **Krug.** Ako deo pokaže na nešto što ga sadrži, brojač vlasnika nikad ne padne na nulu i memorija se ne oslobodi. Kod struktura koje se grade samo odozdo naviše to ne može da se dogodi.
- **Prećutano deljenje.** Funkcija koja vraća strukture sa zajedničkim delovima treba to da kaže u opisu. Onaj ko je poziva to iz tipa ne vidi.
