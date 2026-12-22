---
title: Node skipping
serbian: Preskakanje čvora
summary: Čvor se iz povezane liste briše tako što se veza koja u njega ulazi preusmeri na ono iza njega. Kad ta veza nije dostupna, sledeći se useli na njegovo mesto, pa se preskoči sledeći.
related: povezana-lista, pomeranje-vrednosti, cuvar-na-pocetku-liste, option-box, take, mut-option, disjunktni-skupovi, lru-kes
---
## Osnovni potez

U [povezanoj listi](pojam:povezana-lista) čvor postoji samo zato što neko na njega pokazuje. Da bi nestao, ne menja se on, nego **veza koja u njega ulazi**:

```niz
pre | 4:->5 [5]:->1 1:->9 9
posle | {4}:->1 ~5 1:->9 9
```

Ništa se ne pomera i ništa ne kopira, pa je cena ista za listu od tri i od tri miliona čvorova. Skupo može da bude samo nalaženje mesta.

## Mesto, a ne čvor

Veza koja ulazi u čvor stoji u njegovom prethodniku, ili u promenljivoj `head` ako je prvi. Zato je za brisanje najzgodnije držati baš to **mesto**. U Rustu je to [`&mut Option<Box<Node>>`](pojam:mut-option), i prvi čvor prestaje da bude poseban slučaj:

```rust
struct Node {
    val: i32,
    next: Option<Box<Node>>,
}
type List = Option<Box<Node>>;

/// Izbaci čvor koji stoji na ovom mestu i vrati njegovu vrednost.
fn remove(slot: &mut List) -> Option<i32> {
    let node = slot.take()?;
    *slot = node.next; // mesto sada drži ono iza
    Some(node.val)
}

fn list(vals: &[i32]) -> List {
    let front = |next, &val| Some(Box::new(Node { val, next }));
    vals.iter().rev().fold(None, front)
}
fn values(list: &List) -> Vec<i32> {
    let nodes = std::iter::successors(list.as_deref(), |n| n.next.as_deref());
    nodes.map(|n| n.val).collect()
}

let mut head = list(&[4, 5, 1, 9]);
assert_eq!(remove(&mut head), Some(4)); // prvi
let after_five = &mut head.as_mut().unwrap().next;
assert_eq!(remove(after_five), Some(1)); // iz sredine
assert_eq!(remove(after_five), Some(9)); // poslednji
assert_eq!(values(&head), [5]);
```

Red `*slot = node.next` u drugim jezicima glasi `previous.next = node.next`. U zadatku [203](problem:0203#zadatak) se tako izbacuje više čvorova u jednom prolazu. Drugi način da se prvi čvor ne izdvaja je [čuvar na početku liste](pojam:cuvar-na-pocetku-liste).

## Kad prethodnik nije dostupan

Ponekad je dat samo čvor. Iz njega se vidi ono iza, a ne i ono ispred, pa veza koju bi trebalo promeniti nije na dohvat. Ali jedna veza jeste: ona koja iz njega **izlazi** i ulazi u sledeći. Sledeći dakle može da se preskoči. Da se njegova vrednost ne bi izgubila, prvo se preseli:

```niz
dat je čvor 5 | 4 [5]:->1 (1):->9 9
vrednost i veza sledećeg prelaze ovamo | 4 {1}:->9 ~1 9
čitano od početka | 4 1 9
```

```rust
struct Node {
    val: i32,
    next: Option<Box<Node>>,
}

/// Vraća false za poslednji čvor: njega ovako nije moguće obrisati.
fn delete(node: &mut Node) -> bool {
    let Some(next) = node.next.take() else {
        return false;
    };
    *node = *next; // i vrednost i veza
    true
}

let tail = Some(Box::new(Node { val: 9, next: None }));
let mut node = Node { val: 5, next: Some(Box::new(Node { val: 1, next: tail })) };
assert!(delete(&mut node));
assert_eq!((node.val, node.next.as_ref().unwrap().val), (1, 9));
assert!(delete(&mut node)); // 9 se useli umesto 1
assert!(!delete(&mut node)); // sada je poslednji
```

Zašto je tačno: pre poteza se čita „…, dati, sledeći, ostatak“, a posle „…, sledeći, ostatak“. Nestala je data **vrednost**, ali **kutija** sledećeg. Veza koja ulazi u datu kutiju nije ni dotaknuta, i još važi. Animacija: [Delete Node in a Linked List](problem:0237#kopija).

## Šta se vidi spolja

Za onoga ko listu čita od početka, razlike nema. Za onoga ko je zapamtio određen čvor, ima, i to na dva mesta. Sa [Rc i RefCell](pojam:rc-i-refcell), gde čvor sme da ima više vlasnika, to se lepo vidi:

```rust
use std::{cell::RefCell, rc::Rc};

struct Node {
    val: i32,
    next: Option<Rc<RefCell<Node>>>,
}
let node = |val, next| Rc::new(RefCell::new(Node { val, next }));

let nine = node(9, None);
let one = node(1, Some(nine.clone()));
let five = node(5, Some(one.clone()));
let head = node(4, Some(five.clone()));

// Brisanje vrednosti 5 bez prethodnika.
let next = five.borrow_mut().next.take().unwrap();
five.borrow_mut().val = next.borrow().val;
five.borrow_mut().next = next.borrow().next.clone();

assert_eq!(five.borrow().val, 1); // ko je pamtio čvor 5, sada vidi 1
one.borrow_mut().val = 100; // ko je pamtio čvor 1, menja izbačen čvor
let second = head.borrow().next.clone().unwrap();
assert_eq!(second.borrow().val, 1); // a lista to ne zna
```

U jezicima bez provere, drugi slučaj je i gori: izbačen čvor može već da bude oslobođen. Obična `&mut` referenca u Rustu takvog drugog pokazivača ne dozvoljava.

## Poslednji čvor i prazan čvor na kraju

Za poslednji čvor nema koga useliti, a veza ispred njega mora da postane prazna. Bez prethodnika to ne može. Postoji dogovor koji prepreku uklanja: lista na kraju uvek ima jedan **prazan čvor**, koji ne nosi podatak. Tada iza svakog pravog čvora neko stoji:

```niz
4 → 9 → prazan, briše se 9 | 4 [9] (0):prazan
prazan se useli umesto 9 | 4 {0}:prazan ~0
```

Cena je jedan čvor više, i to što svako čitanje mora da zna da na praznom stane.

## Isti potez bez liste

Preskakanje radi svuda gde podatak ima jednu vezu „sledeći“ ili „roditelj“, pa i kad su veze obični indeksi u nizu:

```rust
// next[i] je redni broj sledećeg; poslednji pokazuje na sebe.
let mut next = [1, 2, 3, 4, 4];
next[1] = next[next[1]]; // čvor 2 je preskočen
assert_eq!(next, [1, 3, 3, 4, 4]);

// Skraćivanje puta do korena: svaki čvor usput preskoči svog roditelja.
let mut parent = [0, 0, 1, 2, 3, 4];
let mut x = 5;
while parent[x] != x {
    parent[x] = parent[parent[x]];
    x = parent[x];
}
assert_eq!(x, 0);
assert_eq!(parent, [0, 0, 1, 1, 3, 3]); // put od 5 je sa pet koraka pao na tri
```

Drugi primer je ono što [disjunktne skupove](pojam:disjunktni-skupovi) čini brzim. Svako traženje korena usput skrati put za sledeće.

## Kada ne pomaže

- **Čvorovi su zapamćeni spolja**, na primer u mapi „ključ, njegov čvor“. Posle useljenja mapa laže na dva mesta. Zato [LRU keš](pojam:lru-kes) koristi dvostruko povezanu listu: svaki čvor zna prethodnika, i briše se osnovnim potezom, bez seljenja.
- **Vrednost je velika i upisana u sam čvor.** Useljenje je kopira celu, a osnovni potez nijedan bajt. Izmereno je u poređenju zadatka [237](problem:0237#kopija). Ako čvor drži `Box`, `String` ili `Vec`, seli se samo adresa i još koji podatak.
- **Čvorove čita druga nit.** Useljenje su dve izmene, vrednost i veza, i čitalac može da naiđe između njih. Kod osnovnog poteza menja se samo jedna veza.
- **Traži se samo brisanje po vrednosti ili rednom broju.** Nalaženje mesta je ionako O(n), pa je [Vec](pojam:vec) obično bolji izbor od liste, iako mora da [pomera vrednosti](pojam:pomeranje-vrednosti).

## Zamke

- **`node = node.next`** ne briše ništa. Pomeri se samo lokalna promenljiva, a lista ostane ista.
- **Veza pre vrednosti.** Ako se prvo upiše `node.next = node.next.next`, sledeći čvor je van domašaja, i njegova vrednost sa njim. U Rustu ga prvo izvadi [take](pojam:take), pa su na raspolaganju i vrednost i veza.
- **Korak dalje posle brisanja.** Na mesto obrisanog je upravo došao sledeći, i on još nije pregledan. Ko brisanje ponavlja u petlji, posle brisanja ne sme da se pomeri.
