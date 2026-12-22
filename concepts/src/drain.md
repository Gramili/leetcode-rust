---
title: Vec::drain
summary: Vadi ceo raspon elemenata iz vektora i daje ih redom, a ostatak se pomeri i zatvori prazninu.
related: vec-remove, splice, retain, vec, isecak, extend
docs: Vec::drain | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.drain
docs: String::drain | https://doc.rust-lang.org/std/string/struct.String.html#method.drain
---
## Šta radi

`drain(raspon)` izvadi elemente iz raspona i da ih redom, u vlasništvo. Kad završi, vektor sadrži samo ono što je ostalo.

```rust
let mut nums = vec![1, 2, 3, 4, 5];
let taken: Vec<i32> = nums.drain(1..3).collect();

assert_eq!(taken, [2, 3]);
assert_eq!(nums, [1, 4, 5]);
```

```niz
pre    | 1 [2] [3] 4 5
posle  | 1 (4) (5) _ _
```

## Samo brisanje

Izvađeni elementi ne moraju da se pogledaju. Dovoljan je sam poziv, pa je `drain` i način da se obriše raspon:

```rust
let mut parts = vec!["a", "b", "..", "c"];
let at = parts.iter().position(|&p| p == "..").unwrap();
parts.drain(at - 1..=at);
assert_eq!(parts, ["a", "c"]);
```

Ovo je korak iz zadatka [Simplify Path](problem:0071#parovi): ime i dve tačke iza njega nestaju zajedno. Dva poziva [remove](pojam:vec-remove) bi ostatak pomerila dvaput, a `drain` ga pomera jednom.

## Pražnjenje bez gubitka memorije

`drain(..)` izvadi sve, ali vektor zadrži zauzetu memoriju. Zgodno je za spisak koji se puni i prazni u krug:

```rust
let mut waiting = Vec::with_capacity(100);
waiting.extend([3, 1, 2]);
let total: i32 = waiting.drain(..).sum();

assert_eq!(total, 6);
assert!(waiting.is_empty());
assert!(waiting.capacity() >= 100);
```

`into_iter` bi potrošio ceo vektor, pa bi za sledeći krug trebao nov.

## Razlika od srodnih metoda

| Metoda | Šta vadi |
|---|---|
| [remove](pojam:vec-remove) | jedan element, i vrati ga |
| `truncate` | sve od nekog mesta do kraja, bez vraćanja |
| `drain` | bilo koji raspon, i daje elemente redom |
| [retain](pojam:retain) | sve što ne ispunjava uslov, ma gde bilo |
| [splice](pojam:splice) | raspon, i odmah na njegovo mesto stavi nove |

## Kada se ostatak pomera

Tek kad se završi sa vrednošću koju `drain` vrati. Dok ona postoji, vektor je pozajmljen za menjanje i ne može da se koristi:

```rust,compile_fail
let mut nums = vec![1, 2, 3];
let taken = nums.drain(..1);
nums.push(4); // vektor je još pozajmljen
drop(taken);
```

## Složenost

O(n): izvađeni elementi se predaju ili oslobode, a svi iza raspona se jednom pomere ulevo. Brisanje sa kraja je zato jeftino, a sa početka skupo. Poziv u petlji, kao u zadatku iznad, ume da da O(n²).

## Na šta paziti

- Raspon van granica prekida program, a prazan raspon ne radi ništa.
- `at - 1` za `at = 0` pada ispod nule. Pomaže `saturating_sub`.
- Za `String` postoji ista metoda, ali se granice broje u bajtovima i moraju da padnu između znakova.
