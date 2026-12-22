---
title: impl Fn
summary: Parametar koji prima funkciju ili zatvorenje, pa pozivalac zadaje uslov ili postupak.
related: any-i-all, gruba-sila, rekurzija, obilazak-stabla, is-some-and-i-is-none-or
docs: Trait Fn | https://doc.rust-lang.org/std/ops/trait.Fn.html
docs: Trait FnMut | https://doc.rust-lang.org/std/ops/trait.FnMut.html
docs: Knjiga: zatvorenja | https://doc.rust-lang.org/book/ch13-01-closures.html
---
## Šta radi

Funkcija kao `all` ne zna unapred šta treba da proveri. Uslov joj daje onaj ko je poziva, u obliku **zatvorenja** (engleski: *closure*), male funkcije bez imena: `|x| x < 10`.

Parametar koji to prima piše se `impl Fn(i32) -> bool`. Čita se: bilo šta što može da se pozove sa jednim `i32`, a vrati `bool`.

```rust
fn count(values: &[i32], test: impl Fn(i32) -> bool) -> usize {
    values.iter().filter(|&&x| test(x)).count()
}

let limit = 5;
assert_eq!(count(&[1, 7, 3, 9], |x| x < limit), 2); // zatvorenje vidi limit
assert_eq!(count(&[1, -7, 3], i32::is_negative), 1); // može i obična funkcija
```

Zatvorenje sme da koristi promenljive iz okoline, ovde `limit`. Obična `fn` to ne može, i to je glavna razlika između njih.

## Tri vrste

| Trait | Šta zatvorenje radi sa okolinom | Koliko puta se poziva |
|---|---|---|
| `Fn` | samo je čita | koliko god treba |
| `FnMut` | menja je | koliko god treba |
| `FnOnce` | uzima je sebi | jednom |

Traži se najblaže što je dovoljno. Uslov koji samo poredi je `Fn`. Postupak koji nešto skuplja je `FnMut`:

```rust
fn for_each(values: &[i32], mut action: impl FnMut(i32)) {
    for &x in values {
        action(x);
    }
}

let mut sum = 0;
for_each(&[1, 2, 3], |x| sum += x); // menja promenljivu iz okoline
assert_eq!(sum, 6);
```

## U rekurziji: prosledi referencu

Kad funkcija poziva samu sebe dvaput, zatvorenje ne sme da se potroši u prvom pozivu. Zato se prima `&impl Fn`:

```rust
struct Node {
    val: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

fn all(spot: &Option<Box<Node>>, test: &impl Fn(i32) -> bool) -> bool {
    let Some(node) = spot else { return true };
    test(node.val) && all(&node.left, test) && all(&node.right, test)
}

let leaf = |val| Some(Box::new(Node { val, left: None, right: None }));
let root = Some(Box::new(Node { val: 2, left: leaf(1), right: leaf(3) }));
assert!(all(&root, &|x| x > 0));
assert!(!all(&root, &|x| x < 3));
```

Ista funkcija stoji u zadatku [98](problem:0098#podstabla), gde jednom proverava da je sve manje, a drugi put da je sve veće.

Zamka je pozvati sledeći nivo sa `&test` umesto `test`. Svaki nivo bi tada dodao još jednu referencu, dakle novi tip, i kompajler bi pravio novu verziju funkcije bez kraja. Takav program se ne prevede.

## Da li košta

Uglavnom ne. Za svako zatvorenje kompajler napravi posebnu verziju funkcije, pa poziv uslova može da se ugradi na licu mesta, kao da je ručno napisan. Cena je nešto veći program.

Ako tip mora da bude isti za različita zatvorenja, na primer u nizu, koristi se `&dyn Fn(i32) -> bool`. Tada se adresa funkcije čita dok program radi.

## Na šta paziti

- **Zatvorenje pozajmljuje okolinu.** Dok ono živi, promenljiva koju menja ne može da se koristi drugde.
- **Kada ne treba.** Ako postoji samo jedan uslov, jednostavnije je napisati ga direktno u funkciji.
