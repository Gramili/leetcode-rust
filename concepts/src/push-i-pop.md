---
title: push and pop
summary: Dodavanje na kraj i skidanje sa kraja, oba u O(1), za Vec i za String.
related: vec, string, with-capacity, vracanje-unazad, while-let, vec-insert, monotoni-stek, vecdeque, extend, last-mut
docs: Vec::push | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.push
docs: Vec::pop | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.pop
docs: String::push | https://doc.rust-lang.org/std/string/struct.String.html#method.push
docs: String::pop | https://doc.rust-lang.org/std/string/struct.String.html#method.pop
---
## Šta rade

`push` dodaje jedan element na kraj, a `pop` skida poslednji i vraća ga. Ostali elementi se ne pomeraju.

```niz
push(8) | 3 5 [8]
pop() | 3 5 _
```

```rust
let mut v = vec![3, 5];
v.push(8);
assert_eq!(v, [3, 5, 8]);

assert_eq!(v.pop(), Some(8));
assert_eq!(v, [3, 5]);
```

## Prazan niz nije greška

`pop` vraća `Option`, pa sa praznog niza daje `None` i program nastavlja:

```rust
let mut empty: Vec<i32> = Vec::new();
assert_eq!(empty.pop(), None);
```

Zato se prirodno slaže sa [while let](pojam:while-let), petljom koja radi dok ima elemenata:

```rust
let mut work = vec![1, 2, 3];
let mut order = Vec::new();
while let Some(x) = work.pop() {
    order.push(x);
}
assert_eq!(order, [3, 2, 1]); // poslednji dodat, prvi skinut
```

Ako element treba samo pogledati, bez skidanja, tu je `last()`.

## Isto za tekst

`String` ima istoimene metode, samo rade sa znakovima:

```rust
let mut word = String::from("rib");
word.push('a');
assert_eq!(word, "riba");

assert_eq!(word.pop(), Some('a'));
assert_eq!(word, "rib");

// pop skida ceo znak, i kad on zauzima više bajtova.
let mut s = String::from("miš");
assert_eq!(s.len(), 4);
assert_eq!(s.pop(), Some('š'));
assert_eq!(s.len(), 2);
```

Za dodavanje celog teksta služi `push_str`, a za niz `extend`.

## Koliko koštaju

`pop` je uvek O(1): samo se smanji dužina. Zauzeta memorija ostaje, pa je sledeće dodavanje besplatno.

`push` je O(1) **u proseku**. Kad mesta više nema, niz zauzme veći blok i prepiše sve elemente. Pošto se blok svaki put otprilike udvostruči, to se dešava retko. Kad je broj elemenata poznat, [with_capacity](pojam:with-capacity) taj posao uklanja.

```rust
let mut v = Vec::with_capacity(10);
v.push(1);
v.pop();
assert!(v.is_empty());
assert!(v.capacity() >= 10); // memorija je i dalje tu
```

## Privremena izmena

Par `push` i `pop` može da se koristi i kao „izmeni, uradi nešto, vrati kako je bilo“. Tako radi [vraćanje unazad](pojam:vracanje-unazad): umesto nove reči za svaku mogućnost, ista reč se produži, upotrebi i skrati.

```rust
let mut word = String::from("ka");
let mut made = Vec::new();
for letter in ['o', 'p', 't'] {
    word.push(letter);
    made.push(word.clone());
    word.pop(); // sledeće slovo kreće od istog početka
}
assert_eq!(made, ["kao", "kap", "kat"]);
assert_eq!(word, "ka");
```

Korak po korak se to vidi u zadatku [Letter Combinations](problem:0017#vracanje). Ako se doda više od jednog elementa, zgodnije je zapamtiti dužinu i vratiti je sa [truncate](pojam:truncate):

```rust
let mut path = String::from("src");
let len = path.len();
path.push_str("/lib.rs");
assert_eq!(path, "src/lib.rs");
path.truncate(len);
assert_eq!(path, "src");
```

## A početak?

Na početku niza nema jeftinog para. `insert(0, x)` i `remove(0)` pomeraju sve ostale elemente, pa su O(n). Ako se dodaje i skida sa obe strane, prava struktura je `VecDeque`, sa metodama `push_front` i `pop_front`:

```rust
use std::collections::VecDeque;

let mut queue = VecDeque::from([1, 2, 3]);
assert_eq!(queue.pop_front(), Some(1));
queue.push_back(4);
assert_eq!(queue, [2, 3, 4]);
```

## Na šta paziti

- **Zaboravljen `pop`** posle privremene izmene. Greška se ne vidi odmah, nego tek u sledećem krugu, kad na kraju ostane nešto od prošlog.
- **Referenca na element i `push`.** Dok postoji referenca u niz, `push` nije dozvoljen, jer bi premeštanje memorije moglo da je pokvari. Kompajler to prijavi.
- **`pop().unwrap()`** je u redu samo kad se sigurno zna da niz nije prazan. Inače obradi `None`.
