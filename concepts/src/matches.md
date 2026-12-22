---
title: matches!
summary: Pita da li vrednost odgovara obrascu i vraća true ili false, bez pisanja celog match.
related: match, match-sa-uslovom, if-let, enum, any-i-all
docs: matches! | https://doc.rust-lang.org/std/macro.matches.html
---
## Šta radi

`matches!(vrednost, obrazac)` je `true` ako vrednost odgovara obrascu, a inače `false`. Uzvičnik znači da je to makro.

```rust
let byte = b'E';
assert!(matches!(byte, b'e' | b'E'));
assert!(!matches!(byte, b'0'..=b'9'));
```

To je skraćen zapis za [match](pojam:match) sa dve grane:

```rust
let byte = b'E';
let long = match byte {
    b'e' | b'E' => true,
    _ => false,
};
assert_eq!(long, matches!(byte, b'e' | b'E'));
```

Sve što sme u grani `match`, sme i ovde: više mogućnosti odvojenih sa `|`, opsezi, `_` i ugnežđeni oblici.

## Umesto niza poređenja

Uslov sa više jednakosti ponavlja ime promenljive, a u zagradama se lako pogreši:

```rust
let previous = b'e';
let a = previous == b'e' || previous == b'E';
let b = matches!(previous, b'e' | b'E');
assert_eq!(a, b);
```

U zadatku [Valid Number](problem:0065#zastavice) se tako pita da li je ispred znaka plus ili minus stajalo slovo e. U [prvom rešenju](problem:0065#biblioteka) ista provera stoji u funkciji koju zove [all](pojam:any-i-all).

## Da li je enum baš ta mogućnost

Za `enum` bez izvedenog poređenja `==` ne postoji, a `matches!` uvek radi. Uz to ume da preskoči podatke:

```rust
enum Shape {
    Circle(f64),
    Rect { w: f64, h: f64 },
}

let shapes = [
    Shape::Circle(1.0),
    Shape::Rect { w: 2.0, h: 2.0 },
    Shape::Rect { w: 2.0, h: 3.0 },
];
let circles = shapes.iter().filter(|s| matches!(s, Shape::Circle(_)));
assert_eq!(circles.count(), 1);
```

Za `Option` i `Result` već postoje kraće metode: `is_some()`, `is_none()`, `is_ok()`, `is_err()`.

## Dodatni uslov

Iza obrasca sme da stoji `if`, kao kod [match sa uslovom](pojam:match-sa-uslovom). U njemu se koriste imena iz obrasca:

```rust
let found: Option<i32> = Some(12);
assert!(matches!(found, Some(x) if x > 10));
assert!(!matches!(found, Some(x) if x > 20));

let square = |w: f64, h: f64| matches!((w, h), (a, b) if a == b);
assert!(square(2.0, 2.0));
```

## Kada je bolje nešto drugo

| Treba ti | Koristi |
|---|---|
| samo da ili ne | `matches!` |
| i vrednost iz obrasca | [if let](pojam:if-let) |
| različit posao za svaku mogućnost | [match](pojam:match) |
| jednostavna jednakost | `==` |

## Zamke

**Ime u obrascu nije poređenje.** Malo slovo na mestu obrasca je nova promenljiva i odgovara svemu:

```rust
let limit = 5;
let x = 9;
assert!(matches!(x, _y)); // odgovara uvek
assert!(matches!(x, y if y != limit)); // ovako se poredi sa promenljivom
```

Sa [konstantom](pojam:const) je drugačije. Njeno ime u obrascu znači poređenje sa njenom vrednošću.

**Nova mogućnost u enum-u se ne primeti.** Kod `match` bez grane `_` prevodilac prijavi da nešto nedostaje. `matches!` za sve ostalo ćutke vraća `false`. Kad je bitno da se odluka donese za svaku mogućnost, piši pun `match`.

**U testovima ide uz assert!.** Poruka o grešci tada ne kaže koja je vrednost bila, pa je dobro dodati je: `assert!(matches!(x, Some(_)), "{x:?}")`.

## Cena

Nikakva. Makro se pri prevođenju zameni istim onim `match` izrazom.
