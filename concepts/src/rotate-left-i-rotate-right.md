---
title: rotate_left and rotate_right
summary: Pomeraju ceo isečak ukrug: ono što ispadne na jednom kraju vraća se na drugi.
related: isecak, swap-i-reverse, ciklus-i-korak, ciklicna-zamena, vecdeque, izmena-u-mestu, fill
docs: slice::rotate_right | https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_right
docs: slice::rotate_left | https://doc.rust-lang.org/std/primitive.slice.html#method.rotate_left
docs: u32::rotate_left | https://doc.rust-lang.org/std/primitive.u32.html#method.rotate_left
docs: VecDeque::rotate_right | https://doc.rust-lang.org/std/collections/struct.VecDeque.html#method.rotate_right
---
## Šta radi

`rotate_right(k)` premešta poslednjih k elemenata na početak, a ostale pomera za k mesta udesno:

```rust
let mut v = [1, 2, 3, 4, 5];
v.rotate_right(2);
assert_eq!(v, [4, 5, 1, 2, 3]);
```

```niz
pre | 1 2 3 [4] [5]
posle rotate_right(2) | [4] [5] 1 2 3
```

`rotate_left(k)` radi obrnuto: prvih k ide na kraj.

```rust
let mut v = [1, 2, 3, 4, 5];
v.rotate_left(2);
assert_eq!(v, [3, 4, 5, 1, 2]);
```

Redosled unutar oba dela ostaje isti. Niz je samo presečen na jednom mestu, i delovi su zamenili mesta.

## Dva smera, isto pomeranje

Za niz dužine n, pomeranje za k udesno je isto što i pomeranje za n − k ulevo:

```rust
let mut a = [1, 2, 3, 4, 5];
let mut b = a;
a.rotate_right(2);
b.rotate_left(5 - 2);
assert_eq!(a, b);
```

## k sme da bude najviše dužina

Pomeranje za celu dužinu je dozvoljeno i ne menja ništa. Za jedan više program se prekida:

```rust
let mut v = [1, 2, 3];
v.rotate_right(3);
assert_eq!(v, [1, 2, 3]);

let result = std::panic::catch_unwind(|| [1, 2, 3].rotate_right(4));
assert!(result.is_err());
```

Kad k može da bude veće, uzima se ostatak, jer se posle n pomeranja sve vraća na početak. Vidi [Ciklus i korak](pojam:ciklus-i-korak). Prazan niz mora da se proveri pre toga, jer je deljenje nulom greška:

```rust
fn rotate(v: &mut [i32], k: usize) {
    if !v.is_empty() {
        v.rotate_right(k % v.len());
    }
}

let mut v = [0, 1, 2];
rotate(&mut v, 4);
assert_eq!(v, [2, 0, 1]);
rotate(&mut [], 4); // ne radi ništa
```

## Primer iz zadatka

U zadatku [Rotate List](problem:0061#niz) čvorovi povezane liste stanu u `Vec`, jedan poziv ih pomeri, pa se ponovo povežu. Izabrano rešenje tamo ipak [preseče samu listu](problem:0061#jedan_rez), jer se kod liste pomeranje svodi na tri veze. Kod niza takve prečice nema: svaki element mora da promeni mesto.

## Nad delom niza

Metoda postoji na [isečku](pojam:isecak), pa može i nad delom. Time se element premesti sa jednog mesta na drugo, a svi između se pomere za jedno:

```rust
let mut v = ['a', 'b', 'c', 'd', 'e'];
// 'e' ide na mesto 1, a 'b', 'c' i 'd' se pomere udesno.
v[1..].rotate_right(1);
assert_eq!(v, ['a', 'e', 'b', 'c', 'd']);
```

To je kraće i brže nego [Vec::remove](pojam:vec-remove) pa [Vec::insert](pojam:vec-insert), jer se rep niza ne pomera dvaput.

## Kako bi se uradilo ručno

Uobičajen način bez dodatnog niza su tri obrtanja:

```rust
fn rotate_right(v: &mut [i32], k: usize) {
    v.reverse(); // 5 4 3 2 1
    let (front, back) = v.split_at_mut(k);
    front.reverse(); // 4 5
    back.reverse(); // 1 2 3
}

let mut v = [1, 2, 3, 4, 5];
rotate_right(&mut v, 2);
assert_eq!(v, [4, 5, 1, 2, 3]);
```

Zašto to radi, i kako izgleda nad listom, prikazuje [tri obrtanja](problem:0061#tri_obrtanja). Za niz brojeva isti postupak, i još tri druga, poredi zadatak [Rotate Array](problem:0189#tri_obrtanja).

Gotova metoda bira između više postupaka. U Rustu 1.91 je za `i32` ovako: ako kraći deo ima najviše 64 broja, stavi se na stek i ostali se pomere u jednom potezu, a inače se menjaju blokovi. Korak po korak je to u [sceni o biblioteci](problem:0189#biblioteka). Kako bira nije obećano u dokumentaciji, pa sme i da se promeni.

## Cena

Vreme je O(n), a dodatna memorija je mala i stalna. I pomeranje za jedno mesto prolazi kroz ceo niz.

Ako se niz često pomera za po jedno mesto, bolji je [VecDeque](pojam:vecdeque). Kod njega se pomera samo početak, pa je cena jednog pomeranja stalna:

```rust
use std::collections::VecDeque;

let mut queue = VecDeque::from([1, 2, 3, 4]);
queue.rotate_left(1);
assert_eq!(queue, [2, 3, 4, 1]);
```

## Na šta paziti

- **Smer.** „Udesno“ znači ka većim indeksima. Ako u zadatku piše da se čita od drugog mesta, proveri na tri elementa.
- **Pomera se sadržaj, a ne pogled.** Kad je dovoljno da se niz *čita* od nekog mesta ukrug, jeftinije je da se ništa ne pomera:

```rust
let v = [1, 2, 3, 4, 5];
let seen: Vec<i32> = v.iter().cycle().skip(3).take(5).copied().collect();
assert_eq!(seen, [4, 5, 1, 2, 3]);
```

- **`rotate_left` nad brojem** je druga metoda, istog imena. Ona ukrug pomera bitove, a pomeraj sme da bude i veći od širine broja.

## Isto ime nad brojem

Bit koji kod običnog [pomeranja](pojam:pomeranje-bitova) ispadne levo ovde se vrati desno:

```rust
assert_eq!(0b1001_0000_u8 << 1, 0b0010_0000);
assert_eq!(0b1001_0000_u8.rotate_left(1), 0b0010_0001);
assert_eq!(0xABCD_1234_u32.rotate_left(16), 0x1234_ABCD);
```

Rotacija za pola širine zameni gornju i donju polovinu. Tako počinje [izabrano rešenje za Reverse Bits](problem:0190#zamene).
