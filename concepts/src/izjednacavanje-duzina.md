---
title: Length alignment
serbian: Izjednačavanje dužina
summary: Dva puta različite dužine koji se negde spajaju svode se na puteve jednake dužine, pa dva pokazivača do spoja stižu u istom koraku.
related: dva-pokazivaca, povezana-lista, spori-i-brzi-pokazivac, hashset, gruba-sila
---
## Problem

Dve povezane liste se od nekog čvora spajaju i dalje dele isti rep, kao slovo Y. Treba naći čvor spajanja, bez dodatne memorije. Dva pokazivača koja kreću sa dve glave i idu korak po korak sreli bi se na spoju samo kad bi krakovi pre spoja bili jednako dugi. U opštem slučaju nisu.

**Izjednačavanje dužina** je ideja da se pokazivači postave tako da im do spoja ostane isti broj koraka. Onda je dovoljno ići zajedno i stati na prvom zajedničkom čvoru.

## Prvi način: odmakni duži

Neka A ima a čvorova pre spoja, B ima b, a zajednički rep c. Dužine su m = a + c i n = b + c, pa je m − n = a − b: razlika dužina potiče samo iz krakova. Kad pokazivač duže liste prvo sam odmakne |m − n| koraka, oba imaju po min(a, b) čvorova do spoja.

```niz
A                | [4] 1 {8} 4 5
B, odmaknut za 1 | ~5 (6) 1 {8} 4 5
```

U oba reda je do kraja pet čvorova. Zatim idu zajedno i porede adrese: 4 i 6, pa 1 i 1 (ista vrednost, ali različiti čvorovi), pa 8 i 8, isti čvor. Cena je brojanje obe liste do kraja pre prvog koraka.

## Drugi način: pređi na drugu listu

Brojanje može da se izbegne. Pokazivač koji stigne do kraja svoje liste nastavlja od glave druge. Prvi tako pređe a + c + 1 + b koraka do spoja u drugom krugu (jedan korak je na `None`), a drugi b + c + 1 + a. To je isti broj, pa stignu zajedno.

```rust
use std::rc::Rc;

struct Node {
    next: Option<Rc<Node>>,
}

fn same(a: &Option<Rc<Node>>, b: &Option<Rc<Node>>) -> bool {
    match (a, b) {
        (Some(a), Some(b)) => Rc::ptr_eq(a, b),
        (None, None) => true,
        _ => false,
    }
}

type Link = Option<Rc<Node>>;

fn meeting(head_a: &Link, head_b: &Link) -> Link {
    let (mut a, mut b) = (head_a.clone(), head_b.clone());
    while !same(&a, &b) {
        // Sa kraja svoje liste na glavu druge.
        a = match a { Some(n) => n.next.clone(), None => head_b.clone() };
        b = match b { Some(n) => n.next.clone(), None => head_a.clone() };
    }
    a
}

// Zajednički rep od dva čvora; A ima još tri svoja, B jedan.
let tail = Rc::new(Node { next: Some(Rc::new(Node { next: None })) });
let mut a = Some(Rc::clone(&tail));
for _ in 0..3 {
    a = Some(Rc::new(Node { next: a }));
}
let b = Some(Rc::new(Node { next: Some(Rc::clone(&tail)) }));
let found = meeting(&a, &b).unwrap();
assert!(Rc::ptr_eq(&found, &tail));

// Bez spoja oba stignu do None u istom koraku.
let c = Some(Rc::new(Node { next: None }));
assert!(meeting(&a, &c).is_none());
```

## Zašto je tačno

Pre spoja su pokazivači u različitim krakovima, ili u istom kraku na različitim mestima, pa ne mogu da budu na istom čvoru. Kad oba imaju isti broj koraka do spoja, na spoj stižu u istom koraku, i to je njihov prvi zajednički čvor. Ako spoja nema, oba posle m + n + 1 koraka stoje na `None`, i to se računa kao susret sa odgovorom „nema“.

## Gde se koristi

- Presek dve liste, zadatak [160](problem:0160#prelazak), i isto sa brojanjem u [trećem rešenju](problem:0160#duzine).
- Najbliži zajednički predak u stablu kad čvor zna samo roditelja: dva lanca do korena su dve liste sa zajedničkim repom. Ako je dubina upisana u čvor, prvi način ne mora ni da broji.
- Sabiranje brojeva čije su cifre u listama od najviše, zadatak [445](problem:0445#pogled_unapred): razlika dužina kaže koliko prvih cifara dužeg broja nema para. Ovde se poravnava zbog kraja, a ne zbog spoja, jer su jedinice jedna ispod druge tek kad su liste poravnate zdesna.
- Isti trik sa razmakom: kod [n-tog od kraja](pojam:spori-i-brzi-pokazivac) prednji pokazivač odmakne n koraka, pa kad on stigne do kraja, zadnji je tamo gde treba.

## Kada ne pomaže

- Kad lanci imaju krug, kraj ne postoji, pa ni dužina. Prvo treba proveriti krug.
- Kad čvor može da ima više sledećih (graf, git sa spajanjima), lanac nije lista i spoj nije jedan.
- Kad je svaki korak skup (upit u bazu), prelazak na drugu listu čita čvorove dvaput; skup viđenih ih čita jednom.

## Zamke

- **Preskočen `None`.** Ko sa poslednjeg čvora skoči pravo na glavu druge liste, ima put kraći za jedan. Sa spojem i dalje radi, ali bez spoja se pokazivači nikad ne poklope i petlja se vrti zauvek.
- **Odmiče kraća lista.** Tada razlika raste umesto da nestane.
- **Poređenje vrednosti.** Spoj je isti čvor, a ne čvor iste vrednosti; porede se adrese (`Rc::ptr_eq`).
