---
title: Shifting values
serbian: Pomeranje vrednosti
summary: Rupa se zatvara tako što se vrednosti iza nje pomere za jedno mesto, a mesta ostaju gde jesu. U nizu je to pravilo, a u povezanoj listi skoro uvek suvišan posao.
related: preskakanje-cvora, vec-remove, vec-insert, retain, copy-within, swap-remove, sortiranje-umetanjem, hes-tabela, povezana-lista
---
## Ideja

Kad iz sredine nečega nestane jedan podatak, ostane rupa. Može da se zatvori na dva načina: da se promeni **raspored mesta**, ili da se mesta ostave, a promeni **šta na njima piše**. Ovo je drugi način.

```niz
briše se 5 | 4 [5] 1 9 3
svi iza za jedno ulevo | 4 (1) (9) (3) ~3
poslednje mesto se odseče | 4 1 9 3
```

Posle prvog prepisivanja tražene vrednosti više nema, ali susedna stoji dvaput. Svaki sledeći korak gura taj duplikat udesno. Kad stigne do kraja, iza njega nema nikoga i može da se odbaci.

## Niz: tu je neizbežno

U nizu su elementi u memoriji jedan do drugog, bez praznina. Zato svako brisanje i svako umetanje u sredini pomera ostatak. Tačno to rade [Vec::remove](pojam:vec-remove) i [Vec::insert](pojam:vec-insert). Ručno, sa [copy_within](pojam:copy-within):

```rust
let mut items = vec![4, 5, 1, 9, 3];
let at = 1;
items.copy_within(at + 1.., at);
items.pop(); // duplikat sa kraja
assert_eq!(items, [4, 1, 9, 3]);

let mut same = vec![4, 5, 1, 9, 3];
same.remove(1);
assert_eq!(same, items);
```

Složenost je O(n), ali jedan po jedan bajt se ne pomera: ceo blok se prepiše odjednom, pa je za kratke nizove to vrlo brzo.

Skupo postaje kad se ponavlja. Brisanje k elemenata sa k poziva `remove` pomera isti rep k puta. [retain](pojam:retain) svaki element pomeri najviše jednom, odmah na konačno mesto:

```rust
/// Koliko se vrednosti pomeri kad se parni brišu jedan po jedan.
fn one_by_one(items: &mut Vec<i32>) -> usize {
    let (mut at, mut moved) = (0, 0);
    while at < items.len() {
        if items[at] % 2 == 0 {
            moved += items.len() - at - 1;
            items.remove(at);
        } else {
            at += 1;
        }
    }
    moved
}

let mut items: Vec<i32> = (0..1_000).collect();
assert_eq!(one_by_one(&mut items), 250_000);

// U jednom prolazu: pomera se samo ono što ostaje, svako po jednom.
let mut again: Vec<i32> = (0..1_000).collect();
let mut moved = 0;
again.retain(|x| {
    let keep = x % 2 != 0;
    moved += usize::from(keep);
    keep
});
assert_eq!((again, moved), (items, 500));
```

## Povezana lista: radi, ali bez potrebe

Ista zamisao može i u [povezanoj listi](pojam:povezana-lista). Čvorovi i veze ostanu, a vrednosti se pomere za po jedan čvor unapred:

```rust
struct Node {
    val: i32,
    next: Option<Box<Node>>,
}

fn delete(node: &mut Node) {
    let mut current = node;
    loop {
        let next = current.next.as_deref().expect("čvor nije poslednji");
        current.val = next.val;
        if next.next.is_none() {
            break;
        }
        current = current.next.as_deref_mut().unwrap();
    }
    current.next = None; // duplikat sa kraja
}

let list = |vals: &[i32]| {
    let front = |next, &val| Some(Box::new(Node { val, next }));
    vals.iter().rev().fold(None, front)
};
let mut head = list(&[4, 5, 1, 9, 3]).unwrap();
delete(head.next.as_deref_mut().unwrap());

let mut seen = vec![];
let mut at = Some(&*head);
while let Some(node) = at {
    seen.push(node.val);
    at = node.next.as_deref();
}
assert_eq!(seen, [4, 1, 9, 3]);
```

Ali u listi duplikat ne mora da putuje do kraja. Mesta nisu vezana za susedstvo u memoriji, pa čvor može da se izostavi iz sredine čim se pojavi višak. To je [preskakanje čvora](pojam:preskakanje-cvora): jedno prepisivanje umesto n. Obe verzije su u zadatku 237: [pomeranje](problem:0237#pomeranje) i [useljenje sledećeg](problem:0237#kopija), sa izmerenom razlikom.

| Gde | Cena jednog brisanja | Zašto |
|---|---|---|
| niz, redosled važan | O(n), u bloku | rupa nije dozvoljena |
| niz, redosled nije važan | O(1), [swap_remove](pojam:swap-remove) | poslednji uskoči u rupu |
| lista, pomeranje | O(n), čvor po čvor | duplikat se gura do kraja |
| lista, preskakanje | O(1) | rupa u listi ne postoji |

## Pomeranje umesto zamene

Kad se element nosi kroz niz na svoje mesto, niz uzastopnih zamena radi duplo: svaka zamena upiše i element koji će već u sledećem koraku opet da se pomeri. Bolje je element držati po strani, pomerati ostale u rupu, i na kraju ga upisati jednom. Tako radi [sortiranje umetanjem](pojam:sortiranje-umetanjem):

```rust
let mut items = [2, 5, 7, 9, 4]; // poslednji treba na svoje mesto
let held = items[4];
let mut hole = 4;
while hole > 0 && items[hole - 1] > held {
    items[hole] = items[hole - 1]; // sused upada u rupu
    hole -= 1;
}
items[hole] = held;
assert_eq!(items, [2, 4, 5, 7, 9]);
```

## Brisanje iz heš tabele bez oznake

Najmanje poznata, a vrlo korisna primena. U [heš tabeli](pojam:hes-tabela) gde se sudar rešava prelaskom na sledeće slobodno mesto, obrisano mesto ne sme samo da se isprazni: pretraga staje na prvom praznom, pa bi ključevi iza njega postali nevidljivi. Često rešenje je oznaka „ovde je nešto bilo“, ali se oznake gomilaju i usporavaju pretragu.

Umesto toga, ključevi iza rupe se pomere unazad, ali samo oni kojima to sme, jer im je prirodno mesto u rupi ili pre nje:

```rust
const SIZE: usize = 8;
let home = |key: usize| key % SIZE;

// 1, 9 i 17 svi žele mesto 1; 4 stoji na svom.
let mut table = [None, Some(1), Some(9), Some(17), Some(4), None, None, None];

let mut hole = 1; // briše se ključ 1
table[hole] = None;
let mut at = (hole + 1) % SIZE;
while let Some(key) = table[at] {
    // Koliko je ključ daleko od svog mesta, a koliko od rupe, ukrug.
    let from_home = (at + SIZE - home(key)) % SIZE;
    let from_hole = (at + SIZE - hole) % SIZE;
    if from_home >= from_hole {
        table[hole] = table[at].take();
        hole = at;
    }
    at = (at + 1) % SIZE;
}
// 9 i 17 su prišli, a 4 je ostao: pre svog mesta ne sme.
assert_eq!(table, [None, Some(9), Some(17), None, Some(4), None, None, None]);
```

## Zamke

- **Zaboravljen kraj.** Posle pomeranja poslednja vrednost stoji dvaput. Dužina mora da se smanji, ili čvor da se odseče.
- **Smer prepisivanja.** Pri zatvaranju rupe se ide od nje ka kraju, a pri otvaranju mesta za nov element od kraja ka njoj. U pogrešnom smeru se ista vrednost razmnoži kroz ceo ostatak. `copy_within` to sam reši.
- **Pokazivači i indeksi gledaju mesto, a ne vrednost.** Ko je zapamtio „element na mestu 3“, posle pomeranja tamo nalazi nešto drugo. Kad se pamte spolja, pomaže stalna oznaka (id) umesto mesta.
- **Velike vrednosti.** Cena je broj pomerenih puta veličina svake. Ako je struktura velika, u niz se stavlja `Box` ili indeks.

## Kada ne

- Briše se često iz sredine dugačkog niza, a redosled nije važan: [swap_remove](pojam:swap-remove).
- Briše se mnogo odjednom: [retain](pojam:retain).
- Struktura je lista: promeni se jedna veza.
- Briše se samo sa početka: [VecDeque](pojam:vecdeque).
