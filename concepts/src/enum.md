---
title: enum
summary: Tip čija je vrednost uvek tačno jedna od nabrojanih mogućnosti, svaka sa svojim podacima.
related: konacni-automat, match-sa-uslovom, ordering, if-let, match
docs: Definisanje tipa enum (knjiga) | https://doc.rust-lang.org/book/ch06-01-defining-an-enum.html
docs: match (knjiga) | https://doc.rust-lang.org/book/ch06-02-match.html
docs: enum (referenca jezika) | https://doc.rust-lang.org/reference/items/enumerations.html
---
## Šta je enum

`struct` kaže da vrednost ima **i** jedno **i** drugo polje. `enum` kaže da je vrednost **ili** jedno **ili** drugo. Mogućnosti se nabroje jednom, i nijedna druga ne postoji.

```rust
#[derive(Debug, PartialEq, Clone, Copy)]
enum Direction {
    Up,
    Right,
    Down,
    Left,
}

fn turn_right(d: Direction) -> Direction {
    match d {
        Direction::Up => Direction::Right,
        Direction::Right => Direction::Down,
        Direction::Down => Direction::Left,
        Direction::Left => Direction::Up,
    }
}

assert_eq!(turn_right(Direction::Left), Direction::Up);
```

Smer bi mogao da bude i broj od 0 do 3, ali bi onda i 7 bila dozvoljena vrednost. Ovako program u kom je smer besmislen ne može ni da se prevede.

## match mora da pokrije sve

Ako se jedna mogućnost zaboravi, kompajler prijavi grešku i kaže koja nedostaje. Kad se kasnije doda nova, iste greške pokažu svako mesto koje treba dopuniti:

```rust,compile_fail
enum Level { Easy, Medium, Hard }

fn points(level: Level) -> u32 {
    match level {
        Level::Easy => 1,
        Level::Medium => 3,
    } // greška: Hard nije pokriven
}
```

Grana `_` pokriva sve preostalo. Zgodna je, ali isključuje tu pomoć, pa je bolje nabrojati mogućnosti kad ih je malo.

## Mogućnosti sa podacima

Svaka mogućnost sme da nosi svoje podatke, i to različite:

```rust
enum Token {
    Number(i64),
    Operator(char),
    End,
}

fn describe(token: &Token) -> String {
    match token {
        Token::Number(n) => format!("broj {n}"),
        Token::Operator(c) => format!("operacija {c}"),
        Token::End => "kraj".to_string(),
    }
}

assert_eq!(describe(&Token::Number(42)), "broj 42");
assert_eq!(describe(&Token::Operator('+')), "operacija +");
assert_eq!(describe(&Token::End), "kraj");
```

Do broja se dolazi samo u grani u kojoj je potvrđeno da broj postoji.

## Kad pominje samog sebe

Mogućnost sme da sadrži vrednosti istog tipa, ali ne direktno, nego preko `Vec` ili `Box`. Tako se opisuju ugnježdeni podaci bez poznate dubine:

```rust
enum Item {
    Number(i32),
    List(Vec<Item>),
}

/// Koliko je najdublji broj duboko; stavke spoljnog spiska su na dubini 1.
fn deepest(items: &[Item]) -> usize {
    let below = items.iter().map(|item| match item {
        Item::Number(_) => 1,
        Item::List(inner) => match deepest(inner) {
            0 => 0, // unutra nema nijednog broja
            depth => depth + 1,
        },
    });
    below.max().unwrap_or(0)
}

let items = [Item::Number(1), Item::List(vec![Item::Number(4), Item::List(vec![])])];
assert_eq!(deepest(&items), 2);
```

Bez posrednika bi vrednost sadržala celu sebe, pa ne bi imala konačnu veličinu, i prevodilac to odbija. Obilazak ima isti oblik kao tip: jedna grana za svaku mogućnost, a za onu koja sadrži sebe [rekurzivan](pojam:rekurzija) poziv. Tri načina da se takav spisak obiđe su u zadatku [Nested List Weight Sum](problem:0339#zadatak).

## Već su poznati

`Option` i `Result` su obični `enum` tipovi iz standardne biblioteke:

| Tip | Mogućnosti |
|---|---|
| `Option<T>` | `Some(T)`, `None` |
| `Result<T, E>` | `Ok(T)`, `Err(E)` |
| `Ordering` | `Less`, `Equal`, `Greater` |

Zato sve što važi za sopstveni `enum` važi i za njih, i obrnuto: [if let](pojam:if-let) radi sa oba.

## Stanje programa

`enum` je prirodan zapis za stanja automata. Uz `match` po paru (stanje, ulaz) dobija se čitava tabela pravila:

```niz
stanja | [Start] -> Signed -> Number
```

```rust
#[derive(Debug, PartialEq)]
enum State {
    Start,
    Signed,
    Number,
}

fn next(state: State, byte: u8) -> Option<State> {
    match (state, byte) {
        (State::Start, b' ') => Some(State::Start),
        (State::Start, b'+' | b'-') => Some(State::Signed),
        (_, b'0'..=b'9') => Some(State::Number),
        _ => None, // čitanje se ovde završava
    }
}

assert_eq!(next(State::Start, b'-'), Some(State::Signed));
assert_eq!(next(State::Signed, b'-'), None); // drugi znak nije dozvoljen
```

Tako je rešen [String to Integer (atoi)](problem:0008#automat). Opšta ideja je opisana na stranici [konačni automat](pojam:konacni-automat).

## Na šta paziti

- **Vrednost se premešta.** Bez `derive(Clone, Copy)` se `enum` pri dodeli premešta kao svaka druga vrednost, i stara promenljiva više ne može da se koristi. Za jednostavna stanja bez podataka je `Copy` obično dobar izbor.
- **Poređenje i ispis nisu ugrađeni.** Za `==` je potreban `PartialEq`, a za `{:?}` je potreban `Debug`. Oba daje `derive`.
- **Veličina** zavisi od najveće mogućnosti. Ako je jedna mnogo veća od ostalih, umotaj joj podatke u `Box`.
