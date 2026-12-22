---
title: Linked list
serbian: Povezana lista
summary: Niz čvorova u kom svaki zna samo za sledećeg, pa se lista čita isključivo redom.
related: option-box, dodavanje-na-kraj-liste, izmena-u-mestu, rekurzija, mut-option, spori-i-brzi-pokazivac, spajanje-sortiranih-nizova, obrtanje-povezane-liste, cuvar-na-pocetku-liste, stabilna-podela
---
## Šta je povezana lista

Povezana lista se sastoji od **čvorova**. Svaki čuva jednu vrednost i vezu ka sledećem čvoru. Poslednji nema sledećeg. Do liste se dolazi preko prvog čvora, koji se zove **glava** (engleski: *head*).

```niz
lista | 2 -> 4 -> 9
```

Čvorovi u memoriji ne moraju da budu jedan pored drugog. Jedino što ih povezuje je veza, pa do trećeg čvora može da se stigne samo preko prvog i drugog.

## Poređenje sa nizom

| Operacija | Niz | Povezana lista |
|---|---|---|
| Element po indeksu | O(1) | O(n) |
| Dodavanje na početak | O(n) | O(1) |
| Umetanje iza poznatog čvora | O(n) | O(1) |
| Prolazak kroz sve | O(n), brz | O(n), sporiji |

Prolazak je u oba slučaja linearan, ali je niz u praksi znatno brži. Procesor unapred učitava susedne podatke, a čvorovi liste su razbacani po memoriji. Uz to se za svaki čvor posebno zauzima memorija. Zato se u stvarnim programima skoro uvek bira niz, a liste su u zadacima pre svega vežba za rad sa vezama.

## Lista u Rustu

```rust
pub struct ListNode {
    pub val: i32,
    pub next: Option<Box<ListNode>>,
}

// 2 -> 4 -> 9, napravljeno od kraja ka početku.
let third = ListNode { val: 9, next: None };
let second = ListNode { val: 4, next: Some(Box::new(third)) };
let first = ListNode { val: 2, next: Some(Box::new(second)) };

assert_eq!(first.next.as_ref().unwrap().val, 4);
```

`Option` govori da sledećeg čvora možda nema, a `Box` da je on na heap-u i da ima tačno jednog vlasnika. Prvi čvor je vlasnik drugog, drugi trećeg, i tako do kraja. Detaljnije na stranici [Option<Box<T>>](pojam:option-box).

## Tri osnovna načina prolaska

**Samo čitanje.** Ide se kroz reference, a lista ostaje cela.

```rust
use leetcode_types::{ListNode, list_from};

fn sum(head: &Option<Box<ListNode>>) -> i32 {
    let mut total = 0;
    let mut current = head;
    while let Some(node) = current {
        total += node.val;
        current = &node.next;
    }
    total
}

assert_eq!(sum(&list_from(&[2, 4, 9])), 15);
```

**Izmena.** Isto to, ali sa promenljivom referencom.

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

fn double(head: &mut Option<Box<ListNode>>) {
    let mut current = head;
    while let Some(node) = current {
        node.val *= 2;
        current = &mut node.next;
    }
}

let mut list = list_from(&[2, 4, 9]);
double(&mut list);
assert_eq!(list_to_vec(&list), [4, 8, 18]);
```

**Preuzimanje.** Čvorovi se vade iz liste jedan po jedan, i lista se pritom troši. Primer je obrtanje liste (LeetCode 206):

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

fn reverse(mut head: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    let mut reversed = None;
    while let Some(mut node) = head {
        head = node.next.take(); // ostatak liste čeka sledeći krug
        node.next = reversed;    // čvor sada pokazuje unazad
        reversed = Some(node);
    }
    reversed
}

assert_eq!(list_to_vec(&reverse(list_from(&[2, 4, 9]))), [9, 4, 2]);
```

## Česti obrasci u zadacima

- **Gradnja od početka ka kraju**, sa referencom na prazno mesto: [dodavanje na kraj liste](pojam:dodavanje-na-kraj-liste).
- **Korišćenje postojećih čvorova** umesto pravljenja novih: [izmena u mestu](pojam:izmena-u-mestu).
- **Rekurzija**, jer je i ostatak liste opet lista: [rekurzija](pojam:rekurzija).
- **[Obrtanje](pojam:obrtanje-povezane-liste).** Čvor po čvor se skida sa početka i stavlja ispred već skinutih.
- **[Spori i brzi pokazivač](pojam:spori-i-brzi-pokazivac).** Jedan ide čvor po čvor, a drugi po dva. Kad brzi stigne do kraja, spori je na sredini. Na stalnom razmaku nalaze n-ti čvor od kraja: [zadatak 19](problem:0019#spori_brzi).

## Na šta paziti

- Ne izgubi ostatak liste. Pre nego što promeniš `node.next`, sačuvaj ono na šta je pokazivao.
- Prazna lista i lista od jednog čvora su slučajevi na kojima rešenja najčešće padaju.
- Vrlo duga lista može da prepuni stack i pri običnom oslobađanju, jer svaki čvor oslobađa sledećeg. Kod dužina iz LeetCode zadataka to nije problem.
