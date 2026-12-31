---
title: Doubly linked list
serbian: Dvostruko povezana lista
summary: Lista u kojoj svaki čvor zna i sledećeg i prethodnog. Čvor se iz nje izbaci u O(1), bez traženja, ali svaka izmena mora da popravi veze u oba smera.
related: povezana-lista, weak, rc-i-refcell, preskakanje-cvora, lru-kes, cuvar-na-pocetku-liste, vecdeque, spisak-slobodnih, stek
---
## Šta se dobija drugom vezom

U [povezanoj listi](pojam:povezana-lista) čvor zna samo sledećeg. Da bi se izbacio, treba naći onog ispred njega, a to je šetnja od početka. U dvostruko povezanoj listi čvor zna oba suseda, pa je sve potrebno već tu.

```niz
pre | 1 <-> [2] <-> 3
posle | 1 <-> 3
```

| Operacija | Jednostruka | Dvostruka |
|---|---|---|
| Izbaci čvor koji već držiš | O(n), treba prethodnik | O(1) |
| Umetni ispred čvora koji držiš | O(n) | O(1) |
| Skini poslednji | O(n) | O(1), uz vezu ka kraju |
| Čitanje unazad | ne može neposredno | O(n) |
| Veza po čvoru | 1 | 2 |

Prednost postoji samo ako se do čvora već nekako došlo. Ako ga prvo treba potražiti po vrednosti, i to traženje je O(n), svejedno koliko veza čvor ima.

## Pravilo koje mora stalno da važi

Za svaka dva suseda A i B: ako je iza A čvor B, onda je ispred B čvor A. Svaka izmena koja dira jednu vezu mora da popravi i njenu suprotnu. Zato se povezivanje piše kao **jedna radnja**, a ne kao dva reda razbacana po kodu:

- izbacivanje čvora: poveži njegovog prethodnika sa njegovim sledećim;
- umetanje čvora X između A i B: poveži A sa X, pa X sa B;
- umetanje cele podliste: isto, samo što je na levom spoju njen početak, a na desnom njen kraj.

Greška u vezi unazad se dugo ne vidi. Lista čitana od početka izgleda ispravno, a pukne tek kad neko pođe unazad ili izbaci čvor. Test zato treba da pročita listu u oba smera.

## Najjednostavniji oblik u Rustu: brojevi umesto veza

Svi čvorovi su u jednom [nizu](pojam:vec), a veza je redni broj. Nema pitanja vlasništva, jer je vlasnik svih čvorova niz. Jedan prazan čvor na mestu 0 stoji i ispred prvog i iza poslednjeg, pa krajevi nisu poseban slučaj:

```rust
struct List {
    // (prethodni, sledeći, vrednost); čvor 0 je čuvar.
    nodes: Vec<(usize, usize, i32)>,
}

impl List {
    fn new() -> Self {
        List { nodes: vec![(0, 0, 0)] }
    }
    fn connect(&mut self, a: usize, b: usize) {
        self.nodes[a].1 = b;
        self.nodes[b].0 = a;
    }
    fn push_back(&mut self, val: i32) -> usize {
        let (last, new) = (self.nodes[0].0, self.nodes.len());
        self.nodes.push((0, 0, val));
        self.connect(last, new);
        self.connect(new, 0);
        new
    }
    fn unlink(&mut self, at: usize) {
        let (before, after, _) = self.nodes[at];
        self.connect(before, after);
    }
    fn values(&self) -> Vec<i32> {
        let next = |&at: &usize| Some(self.nodes[at].1);
        std::iter::successors(next(&0), next)
            .take_while(|&at| at != 0)
            .map(|at| self.nodes[at].2)
            .collect()
    }
}

let mut list = List::new();
let nodes: Vec<usize> = [1, 2, 3].map(|v| list.push_back(v)).to_vec();
list.unlink(nodes[1]); // iz sredine, bez traženja
assert_eq!(list.values(), [1, 3]);
list.unlink(nodes[0]); // prvi, istim kodom
assert_eq!(list.values(), [3]);
list.push_back(4);
assert_eq!(list.values(), [3, 4]);
```

Ovako je napravljen i [LRU keš](pojam:lru-kes); mesta izbačenih čvorova se tamo koriste ponovo. Kako se to radi opisuje [spisak slobodnih](pojam:spisak-slobodnih). Izbačen broj sme da se zaboravi, ali ne sme da se upotrebi: mesto može već da pripada drugom čvoru.

## Čvorovi sa vezama: `Rc` napred, `Weak` nazad

Kad su čvorovi posebni objekti, na svakog pokazuju dva suseda, pa jedan vlasnik nije dovoljan. Uobičajen oblik je [Rc i RefCell](pojam:rc-i-refcell). Pri tom samo jedan smer sme da bude vlasnički. Drugi je [Weak](pojam:weak), koji pokazuje, ali ne drži:

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Node {
    val: i32,
    prev: Option<Weak<RefCell<Node>>>,
    next: Option<Rc<RefCell<Node>>>,
}
let node = |val| Rc::new(RefCell::new(Node { val, prev: None, next: None }));

fn connect(a: &Rc<RefCell<Node>>, b: &Rc<RefCell<Node>>) {
    a.borrow_mut().next = Some(b.clone());
    b.borrow_mut().prev = Some(Rc::downgrade(a));
}

let (one, two) = (node(1), node(2));
connect(&one, &two);
assert_eq!(Rc::strong_count(&one), 1); // veza unazad se ne broji
let back = two.borrow().prev.as_ref().unwrap().upgrade();
assert_eq!(back.unwrap().borrow().val, 1);

drop(one);
// Prvi čvor je nestao, iako drugi i dalje ima vezu ka njemu.
assert!(two.borrow().prev.as_ref().unwrap().upgrade().is_none());
```

Takav je čvor u zadatku [430](problem:0430#umetanje).

## Krug

U **kružnoj** listi poslednji pokazuje na prvi, i obrnuto, pa nijedna veza nije prazna. Kraj se dobija odmah, kao prethodnik početka, i dva kruga se spajaju sa četiri upisa. To koristi zadatak [426](problem:0426#krugovi).

Ako su u krugu sve veze `Rc`, on se nikad ne oslobodi: svaki čvor drže susedi, i kad cela lista postane nedostižna. Krug tada mora ručno da se raskine:

```rust
use std::cell::RefCell;
use std::rc::Rc;

struct Node {
    next: Option<Rc<RefCell<Node>>>,
}
let a = Rc::new(RefCell::new(Node { next: None }));
a.borrow_mut().next = Some(a.clone()); // krug od jednog čvora
let watch = Rc::downgrade(&a);

let next = a.borrow_mut().next.take(); // raskidanje
drop(next);
drop(a);
assert!(watch.upgrade().is_none()); // bez raskidanja bi ostao u memoriji
```

Gotova lista iz biblioteke, blok po blok i izmerena prema `Vec`-u: [LinkedList in memory](celina:memory/linked_list_layout).

## Kada je pravi izbor

- **Redosled se menja po nekom čvoru spolja.** Mapa pamti gde je čvor, a lista kojim su redom korišćeni. To je [LRU keš](pojam:lru-kes), i strukture [LRU cache](celina:data_structures/lru_cache) i [Timing wheel](celina:data_structures/timing_wheel).
- **Umeću se celi delovi**, a krajevi su im poznati.

Ako se dodaje i skida samo sa krajeva, [VecDeque](pojam:vecdeque) radi isto bez ijedne veze, i čuva podatke jedan do drugog u memoriji. Standardna biblioteka ima i `std::collections::LinkedList`, koja jeste dvostruko povezana, ali u stabilnom Rustu ne daje da se iz sredine izbaci čvor koji je zapamćen, pa glavna prednost ove strukture kod nje izostaje.

## Zamke

- **Popravljen samo jedan smer.** Najčešća greška pri umetanju podliste je što prvi čvor ostatka i dalje pokazuje na starog prethodnika.
- **Dva imena za isti čvor.** U listi od jednog čvora su prvi i poslednji isti. U Rustu [borrow_mut](pojam:borrow-i-borrow-mut) nad oba istovremeno obara program, pa se čvorovi otvaraju jedan po jedan.
- **Dugačka lista i oslobađanje.** Podrazumevano oslobađanje ide rekurzivno kroz `next`, pa lista od stotina hiljada čvorova može da prepuni stack. Rešenje je petlja u [Drop](pojam:drop).
- **Čvorovi razbacani po memoriji.** Prolazak kroz celu listu je znatno sporiji od prolaska kroz niz iste dužine. Lista se bira zbog izmena u sredini, a ne zbog čitanja.
