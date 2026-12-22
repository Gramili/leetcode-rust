---
title: position
summary: Mesto prvog elementa koji ispunjava uslov. Za samo „da li postoji“ dovoljan je contains.
related: rposition, any-i-all, windows, let-else, binary-search, isecak, str-find
docs: Iterator::position | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.position
docs: slice::contains | https://doc.rust-lang.org/std/primitive.slice.html#method.contains
docs: Iterator::find | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.find
---
## Šta radi

`position` ide redom kroz iterator i vraća **redni broj** prvog elementa za koji uslov važi. Broji se od nule, pa je kod niza to odmah indeks. Ako takvog nema, vraća `None`.

```rust
let nums = [5, 3, 8, 3];
assert_eq!(nums.iter().position(|&x| x == 3), Some(1));
assert_eq!(nums.iter().position(|&x| x > 9), None);
```

```niz
x == 3 | ~5 {3}:position 8 3
```

Staje na prvom pogotku. Ostatak niza se ne gleda.

## Srodna pitanja

| Pitanje | Metoda | Rezultat |
|---|---|---|
| da li postoji jednak | `contains(&x)` | `bool` |
| da li postoji takav da | [any](pojam:any-i-all) | `bool` |
| na kom je mestu | `position` | `Option<usize>` |
| koji je to element | `find` | `Option` sa elementom |

```rust
let nums = [5, 3, 8, 3];
assert!(nums.contains(&8));
assert!(nums.iter().any(|&x| x > 7));
assert_eq!(nums.iter().position(|&x| x > 7), Some(2));
assert_eq!(nums.iter().find(|&&x| x > 7), Some(&8));
```

Treba izabrati ono što kaže tačno koliko treba. `position(...).is_some()` radi isto što i `any`, ali čitaoca tera da se pita čemu mesto.

## contains

`contains` je metoda [isečka](pojam:isecak), a ne iteratora, i poredi samo na jednakost. Traži referencu, jer radi i za tipove koji se ne kopiraju:

```rust
let words = ["jabuka".to_string(), "kruška".to_string()];
assert!(words.contains(&"kruška".to_string()));
// Bez pravljenja novog String-a:
assert!(words.iter().any(|w| w == "kruška"));
```

Za cele brojeve je napisan tako da kompajler može da poredi više elemenata odjednom, pa je na nizovima brojeva obično brži od ručne petlje.

## Na delu

U zadatku [Set Matrix Zeroes](problem:0073#red_koji_nestaje) se traži prvi red koji sadrži nulu. Spoljna metoda vraća mesto, a unutrašnja samo da ili ne:

```rust
let grid = [vec![1, 2], vec![3, 0], vec![0, 5]];
let first = grid.iter().position(|row| row.contains(&0));
assert_eq!(first, Some(1));
```

Može i nad izvedenim nizom. [windows](pojam:windows) daje preklopljene trojke, a mesto trojke je mesto njenog prvog člana. Tako se u zadatku [Remove Duplicates II](problem:0080#dva_unazad) nalazi prvi višak:

```rust
let nums = [0, 1, 1, 2, 2, 2, 3];
let first = nums.windows(3).position(|w| w[0] == w[2]);
assert_eq!(first, Some(3)); // trojka 2, 2, 2 počinje na mestu 3
```

## Kad ničega nema

Rezultat je `Option`, pa se slučaj „nema“ mora rešiti. Ako tada nema šta da se radi, [let else](pojam:let-else) odmah završi:

```rust
fn after_colon(text: &[u8]) -> &[u8] {
    let Some(at) = text.iter().position(|&b| b == b':') else {
        return &[];
    };
    &text[at + 1..]
}

assert_eq!(after_colon(b"ime:ana"), b"ana");
assert_eq!(after_colon(b"ime"), b"");
```

## Na šta paziti

- **Mesto u iteratoru, ne u nizu.** Posle `skip(2)`, `rev()` ili `filter` brojanje kreće od prvog elementa koji iterator daje, pa indeks treba preračunati.

```rust
let nums = [4, 4, 7, 4];
let in_rest = nums.iter().skip(2).position(|&x| x == 4);
assert_eq!(in_rest, Some(1)); // u celom nizu je to mesto 3
```

- **Poslednje pojavljivanje.** Za njega postoji [rposition](pojam:rposition), koji kreće zdesna, a mesto i dalje broji od početka.
- **Iterator se potroši do pogotka.** Ako je sačuvan u promenljivoj, sledeći poziv nastavlja odatle, i opet broji od nule.

## Cena

Vreme je O(n), jer se u najgorem slučaju gleda svaki element. U uređenom nizu isto pitanje rešava [binary_search](pojam:binary-search) za O(log n). Ako se u istom nizu traži mnogo puta, isplati se napraviti [heš skup](pojam:hashset).
