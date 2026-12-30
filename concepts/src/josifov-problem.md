---
title: Josephus problem
serbian: Josifov problem
summary: n ljudi stoji u krugu i svaki k-ti ispada, dok ne ostane jedan. Njegovo mesto se računa bez izvođenja igre.
related: simulacija, red, kruzni-raspored, modularna-aritmetika, rekurzija, binarni-zapis, simetrija, rotate-left-i-rotate-right
---
## Zadatak

U krugu stoji n ljudi, sa brojevima od 1 do n. Broji se ukrug, i svaki k-ti ispada. Brojanje se nastavlja od prvog iza njega. Pita se ko ostaje poslednji.

Ime je dobio po Josifu Flaviju, istoričaru iz prvog veka, uz čije se ime vezuje priča o ovakvom izboru u opkoljenoj pećini. Zadatak je i danas poznat, jer ima tri lepa rešenja, od kojih svako pokazuje drugu tehniku.

Za n = 7 i k = 2 redom ispadaju 2, 4, 6, 1, 5 i 3, a ostaje 7:

```niz
prvi krug    | 1 (2) 3 (4) 5 (6) 7
drugi krug   | (1) _ 3 _ (5) _ 7
treći krug   | _ _ (3) _ _ _ {7}
```

## Igra sa redom

[Red](pojam:red) zamenjuje krug: ko je preživeo svoje brojanje, odlazi na kraj.

```rust
use std::collections::VecDeque;

fn play(n: usize, k: usize) -> usize {
    let mut circle: VecDeque<usize> = (1..=n).collect();
    while circle.len() > 1 {
        // k − 1 ljudi se preskoči, dakle ode na kraj
        circle.rotate_left((k - 1) % circle.len());
        circle.pop_front();
    }
    circle[0]
}

assert_eq!(play(7, 2), 7);
assert_eq!(play(41, 3), 31);
```

Ovo je čista [simulacija](pojam:simulacija). Pamti sve ljude, pa troši O(n) memorije, a svako ispadanje košta onoliko koliko se pomera krug, najviše k.

## Jednačina: isti krug, druga imena

Kad ispadne prvi čovek, ostaje krug od n − 1 ljudi, i to je ista igra. Jedina razlika je odakle se broji. Ako se mesta broje **od nule**, prvi ispada sa mesta (k − 1) mod n, a mesto odmah iza njega postaje nova nula. Onaj ko je u manjem krugu na mestu p, u većem je na mestu p + k, ukrug:

J(1) = 0, a J(n) = (J(n − 1) + k) mod n.

Mesta su od nule da bi [ostatak pri deljenju](pojam:modularna-aritmetika) radio bez dodatka. Jedinica se doda tek na kraju:

```rust
fn josephus(n: usize, k: usize) -> usize {
    // odgovor za krug od jednog čoveka je mesto 0
    (2..=n).fold(0, |place, size| (place + k) % size) + 1
}

assert_eq!(josephus(7, 2), 7);
assert_eq!(josephus(41, 3), 31);
assert_eq!(josephus(1, 5), 1);
```

Vreme je O(n), a memorija O(1). Ljudi se više nigde ne pamte: umesto da se prati ko ispada, prati se **gde bi stajao pobednik**.

## Kad ispada svaki drugi

Za k = 2 krug se svaki put prepolovi, pa odgovor zavisi samo od bitova broja n:

- Ako je n stepen dvojke, prvi krug izbaci sve parne. Ostaje n / 2 ljudi, a brojanje opet kreće od broja 1. Tako do kraja, i ostaje **1**.
- Ako je n = 2ᵐ + r, gde je r manje od 2ᵐ, sačeka se da ispadne r ljudi. Tada je preostalih 2ᵐ, a na redu je broj 2r + 1. Od njega kreće igra sa stepenom dvojke, pa on i ostaje.

Dakle, odgovor je 2r + 1. U [binarnom zapisu](pojam:binarni-zapis) to znači: skini najvišu jedinicu, pomeri ostatak za jedno mesto ulevo i na kraj dopiši jedinicu. Najviša jedinica je samo prešla na kraj.

```rust
fn every_second(n: u32) -> u32 {
    let top = 1 << n.ilog2();
    2 * (n - top) + 1
}

assert_eq!(every_second(7), 7); // 111 ostaje 111
assert_eq!(every_second(10), 5); // 1010 postaje 0101
assert_eq!(every_second(16), 1); // 10000 postaje 00001
```

Tri načina se slažu:

```rust
fn josephus(n: u32, k: u32) -> u32 {
    (2..=n).fold(0, |place, size| (place + k) % size) + 1
}

for n in 1..=1000_u32 {
    let top = 1 << n.ilog2();
    assert_eq!(josephus(n, 2), 2 * (n - top) + 1);
}
```

## Srodna igra: red umesto kruga

U zadatku [Elimination Game](problem:0390#zadatak) brojevi stoje u redu, a ne u krugu. Ispada svaki drugi, prvo sleva, pa zdesna, i tako naizmenično. To **nije** Josifov problem, i formula 2r + 1 za njega ne važi: za n = 9 bi dala 3, a ostaje 6. Zajedničko im je sledeće:

- posle jednog prolaza ostaje upola manja igra iste vrste, pa postoji jednačina koja veću svodi na manju. Tamo je pomak zamenjen [ogledalom](problem:0390#ogledalo);
- dovoljno je pratiti jedno mesto umesto svih, kao kod [prvog broja i koraka](problem:0390#prvi);
- broj preostalih se svaki put prepolovi, pa se odgovor čita [iz bitova](problem:0390#bitovi).

## Kada koji oblik

| k | n | šta uzeti |
|---|---|---|
| 2 | bilo koje | bitovi, O(1) |
| bilo koje | do nekoliko miliona | jednačina, O(n) |
| malo | ogromno | jednačina koja preskače po ceo krug, O(k log n) |
| bilo koje | malo, a treba i redosled ispadanja | igra sa redom |

Treći red počiva na tome da se, dok je n mnogo veće od k, u jednom krugu izbaci oko n / k ljudi, pa se svi ti koraci mogu sabrati u jedan.

## Zamke

- **Mesto od nule ili broj od jedan.** Jednačina važi samo za mesta od nule. Kad se u nju unese brojanje od jedan, ostatak 0 postane čovek koji ne postoji.
- **Ko je prvi na redu.** Negde ispada prvi, a negde k-ti čovek. Ako prvo ispada broj 1, pa broj 3, to je druga igra, i odgovor je pomeren.
- **k veće od broja preostalih.** Brojanje tada obiđe krug više puta. U simulaciji zato treba ostatak, `(k - 1) % circle.len()`; bez njega `rotate_left` prekida program.
- **Traži se redosled, a ne poslednji.** Jednačina kaže samo ko ostaje. Za ceo redosled ispadanja treba simulacija, ili struktura koja brzo nalazi k-tog preostalog, na primer [Fenvikovo stablo](pojam:fenvikovo-stablo).
