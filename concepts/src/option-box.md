---
title: Option<Box<T>>
summary: Veza ka nečemu što možda postoji i ima tačno jednog vlasnika. Osnova lista i stabala u Rustu.
related: povezana-lista, take, mut-option, rekurzija, as-mut-i-as-ref
docs: Option | https://doc.rust-lang.org/std/option/enum.Option.html
docs: Box | https://doc.rust-lang.org/std/boxed/struct.Box.html
docs: Rekurzivni tipovi sa Box (knjiga) | https://doc.rust-lang.org/book/ch15-01-box.html#enabling-recursive-types-with-boxes
---
## Dva dela, dve uloge

Tip deluje zastrašujuće, ali svaki deo odgovara na jedno pitanje:

- `Option` odgovara na „da li uopšte postoji?“. `None` znači da ne postoji.
- `Box` odgovara na „gde je i čije je?“. Vrednost je na heap-u i ima jednog vlasnika.

Zajedno su zamena za pokazivač koji može da bude nula, poznat iz drugih jezika. Razlika je što kompajler ne dozvoljava da se vrednost upotrebi dok se ne proveri da li postoji.

```niz
tri čvora i kraj | 2 -> 4 -> 9 -> ~None
```

## Zašto je Box neophodan

Struktura ne može direktno da sadrži samu sebe. Čvor bi sadržao čvor, koji sadrži čvor, i veličina bi bila beskonačna. Ovo se ne prevodi:

```rust,compile_fail
struct ListNode {
    val: i32,
    next: Option<ListNode>, // greška: beskonačna veličina
}
```

`Box` je samo adresa, uvek iste veličine, a sam čvor je negde na heap-u:

```rust
struct ListNode {
    val: i32,
    next: Option<Box<ListNode>>,
}

let list = ListNode { val: 2, next: Some(Box::new(ListNode { val: 4, next: None })) };
assert_eq!(list.val + list.next.unwrap().val, 6);
```

`Option` pritom ništa ne košta. Pošto `Box` nikad nije nula, nula služi kao oznaka za `None`:

```rust
use std::mem::size_of;
assert_eq!(size_of::<Option<Box<i64>>>(), size_of::<Box<i64>>());
```

## Kako do sadržaja

Zavisi od toga šta želiš da uradiš:

```rust
let mut slot: Option<Box<i32>> = Some(Box::new(5));

// Čitanje: pozajmi.
if let Some(value) = &slot {
    assert_eq!(**value, 5);
}

// Izmena: pozajmi promenljivo.
if let Some(value) = &mut slot {
    **value += 1;
}

// Preuzimanje: izvadi i ostavi prazno mesto.
let taken = slot.take();
assert_eq!(taken, Some(Box::new(6)));
assert_eq!(slot, None);
```

Dve zvezdice su tu zato što postoje dva sloja: referenca, pa `Box`. Kod čvorova se retko pišu, jer tačka sama prolazi kroz slojeve: `node.val` radi i kad je `node` referenca na `Box`.

## as_ref, as_mut i as_deref

Kad je `Option` iza reference, metode kao `map` i `unwrap` bi pokušale da ga preuzmu. Zato se prvo pretvori u `Option` sa referencom:

| Poziv | Od | Dobija se |
|---|---|---|
| `as_ref()` | `&Option<Box<T>>` | `Option<&Box<T>>` |
| `as_deref()` | `&Option<Box<T>>` | `Option<&T>` |
| `as_mut()` | `&mut Option<Box<T>>` | `Option<&mut Box<T>>` |
| `as_deref_mut()` | `&mut Option<Box<T>>` | `Option<&mut T>` |

```rust
use leetcode_types::list_from;

let list = list_from(&[2, 4]);
let second = list.as_ref().and_then(|node| node.next.as_ref()).map(|node| node.val);
assert_eq!(second, Some(4));
assert!(list.is_some()); // lista je i dalje tu
```

Opširnije: [as_mut i as_ref](pojam:as-mut-i-as-ref).

## Jedan vlasnik

Na isti čvor ne mogu da pokazuju dva `Box`-a. Zato je ovaj tip dobar za liste i stabla, gde svaki čvor ima jednog prethodnika. Za grafove, ili liste sa vezom i napred i nazad, nije dovoljan. Tu se obično koriste indeksi u `Vec` ili `Rc<RefCell<T>>`.

U zadatku [Add Two Numbers](problem:0002#zadatak) su i ulaz i rezultat baš ovog tipa.
