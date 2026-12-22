---
title: match
summary: Poredi vrednost sa spiskom oblika i izvršava prvu granu koja odgovara. Svi slučajevi moraju biti pokriveni.
related: match-sa-uslovom, if-let, enum, ordering, sabloni-isecaka, matches
docs: match (knjiga) | https://doc.rust-lang.org/book/ch06-02-match.html#the-match-control-flow-construct
docs: Izraz match (referenca jezika) | https://doc.rust-lang.org/reference/expressions/match-expr.html
docs: Ključna reč match | https://doc.rust-lang.org/std/keyword.match.html
---
## Šta radi

`match` uzme jednu vrednost i redom je poredi sa oblicima. Izvrši se prva grana koja odgovara, a posle nje se izlazi. Svaka grana se piše kao `oblik => šta da se uradi`.

```rust
fn value(letter: char) -> i32 {
    match letter {
        'I' => 1,
        'V' => 5,
        'X' => 10,
        _ => 0, // sve ostalo
    }
}

assert_eq!(value('V'), 5);
assert_eq!(value('?'), 0);
```

Grane ne „propadaju“ jedna u drugu, kao `switch` u jezicima C i JavaScript. Zato `break` ne postoji, a ne može ni da se zaboravi.

## match je izraz

Ceo `match` ima vrednost, pa može da se dodeli promenljivoj ili vrati iz funkcije. Sve grane zato moraju da daju isti tip.

```rust
let digit = 7;
let shape = match digit {
    4 => "jedan pa pet",
    9 => "jedan pa deset",
    5..=8 => "pet pa jedinice",
    _ => "samo jedinice",
};
assert_eq!(shape, "pet pa jedinice");
```

## Svi slučajevi moraju biti pokriveni

Ako neka vrednost nema granu, program se ne prevodi:

```rust,compile_fail
fn value(letter: char) -> i32 {
    match letter {
        'I' => 1,
        'V' => 5,
        // Greška: šta je sa svim ostalim znakovima?
    }
}
```

To je najveća prednost u odnosu na niz `if`-ova. Kad se nekom `enum` tipu doda nova mogućnost, kompajler pokaže svako mesto na kom nije obrađena.

Grana `_` pokriva sve ostalo. Kod `enum` tipova je zato koristi samo kad stvarno misliš „sve ostalo, i ono što se tek bude dodalo“, jer ona tu pomoć isključuje.

## Šta sve može da bude oblik

```rust
fn describe(n: i32) -> String {
    match n {
        0 => "nula".to_string(),
        1 | 2 | 3 => "malo".to_string(),         // više vrednosti
        4..=9 => "jedna cifra".to_string(),      // opseg, sa oba kraja
        i32::MIN..=-1 => "negativan".to_string(),
        other => format!("veliki broj {other}"), // ime za ostale
    }
}

assert_eq!(describe(2), "malo");
assert_eq!(describe(9), "jedna cifra");
assert_eq!(describe(-5), "negativan");
assert_eq!(describe(40), "veliki broj 40");
```

Ime na mestu oblika, kao `other`, odgovara svemu i tu vrednost odmah pamti. Tako radi i grana `digit => { ... }` u zadatku [Integer to Roman](problem:0012#pravilo): četvorka i devetka imaju svoje grane, a ostalih osam cifara dele jednu.

Oblik može i da rastavi vrednost na delove:

```rust
fn place(point: (i32, i32)) -> &'static str {
    match point {
        (0, 0) => "koordinatni početak",
        (_, 0) => "vodoravna osa",
        (0, _) => "uspravna osa",
        _ => "negde u ravni",
    }
}

assert_eq!(place((5, 0)), "vodoravna osa");
assert_eq!(place((2, 3)), "negde u ravni");
```

## Grana sa više redova

Vitičaste zagrade otvaraju blok. Poslednji izraz bez tačke i zareza je vrednost grane.

```rust
let mut roman = String::new();
match 7 {
    4 => roman.push_str("IV"),
    9 => roman.push_str("IX"),
    digit => {
        if digit >= 5 {
            roman.push('V');
        }
        for _ in 0..digit % 5 {
            roman.push('I');
        }
    }
}
assert_eq!(roman, "VII");
```

## Zamke

**Ime umesto poređenja.** Promenljiva u obliku ne poredi, nego pravi **novu** promenljivu koja odgovara svemu:

```rust
let target = 5;
let hit = match 8 {
    n if n == target => true, // ovako se poredi sa promenljivom
    _ => false,
};
assert!(!hit);
```

Da je pisalo `target => true`, grana bi važila i za 8. Kompajler tada upozorava da se sledeća grana nikad neće izvršiti. Sa [konstantom](pojam:const) je drugačije: njeno ime u obliku se stvarno poredi.

**Redosled.** Uža grana mora da stoji pre šire.

## Kada postoji bolji zapis

- Zanima te samo jedan oblik: [if let](pojam:if-let).
- Pored oblika treba i uslov: [match sa uslovom](pojam:match-sa-uslovom).
- Grane samo prevode mali broj u neku vrednost: niz u kom je taj broj indeks, dakle [direktno adresiranje](pojam:direktno-adresiranje). U zadatku [Integer to Roman](problem:0012#tabela) je to rešenje i izabrano.
