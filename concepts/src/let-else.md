---
title: let else
summary: Izvadi vrednost iz obrasca ili odmah napusti funkciju. Glavni tok ostaje bez uvlačenja.
related: if-let, while-let, match-sa-uslovom, operator-upitnik, is-some-and-i-is-none-or
docs: if let i let else (knjiga) | https://doc.rust-lang.org/book/ch06-03-if-let.html#staying-on-the-happy-path-with-letelse
docs: let-else (Rust by Example) | https://doc.rust-lang.org/rust-by-example/flow_control/let_else.html
---
## Čemu služi

Funkcija često na početku mora da proveri ima li uopšte sa čim da radi. Ako nema, vraća nešto odmah, a ako ima, nastavlja. `let else` to kaže u jednoj naredbi:

```rust
fn first_word_length(text: &str) -> usize {
    let Some(word) = text.split_whitespace().next() else {
        return 0; // nema nijedne reči
    };
    // Odavde word sigurno postoji.
    word.len()
}

assert_eq!(first_word_length("dobar dan"), 5);
assert_eq!(first_word_length("   "), 0);
```

Ako vrednost odgovara obrascu `Some(word)`, promenljiva `word` nastaje i važi **do kraja funkcije**. Ako ne odgovara, izvršava se blok iza `else`.

## Blok mora da napusti to mesto

Posle naredbe `word` mora da postoji. Zato `else` ne sme samo da se završi, nego mora da ode: sa `return`, `break`, `continue` ili `panic!`. Kompajler to proverava:

```rust,compile_fail
fn length(word: Option<&str>) -> usize {
    let Some(word) = word else {
        println!("nema reči"); // greška: odavde se nastavlja dalje
    };
    word.len()
}
```

U petlji je prirodan izbor `continue`, kojim se preskače neispravan element:

```rust
let mut sum = 0;
for token in ["4", "x", "7"] {
    let Ok(number) = token.parse::<i32>() else {
        continue;
    };
    sum += number;
}
assert_eq!(sum, 11);
```

## Razlika prema if let

[if let](pojam:if-let) uvodi promenljivu koja važi samo **unutar** bloka. Ako je taj blok cela funkcija, sav kod se uvuče za jedan nivo, a kod tri provere za tri. `let else` sporedni slučaj skloni na početak, a glavni tok ostaje ravan.

| Pitanje | Oblik |
|---|---|
| Uradi nešto samo ako vrednost postoji | `if let` |
| Bez vrednosti nema smisla nastaviti | `let else` |
| Oba slučaja daju ravnopravan rezultat | `match` |
| Ako je nema, samo prosledi `None` ili grešku | [operator ?](pojam:operator-upitnik) |

## Primer sa povezanom listom

Rekurzija po listi skoro uvek počinje pitanjem da li čvor postoji. Ovako se on usput i izvadi, u vlasništvo:

```rust
use leetcode_types::{ListNode, list_from, list_to_vec};

/// Udvostruči svaku vrednost u listi.
fn double(list: Option<Box<ListNode>>) -> Option<Box<ListNode>> {
    let Some(mut node) = list else {
        return None; // kraj liste
    };
    node.val *= 2;
    node.next = double(node.next.take());
    Some(node)
}

assert_eq!(list_to_vec(&double(list_from(&[1, 5, 3]))), [2, 10, 6]);
```

Pošto ovde `else` vraća baš `None`, isto bi uradio i kraći zapis `let mut node = list?;`. U zadatku 19 to ne može: na kraju liste se vraća par `(None, 0)`, pa je `let else` pravi oblik. Vidi scenu [Rekurzija](problem:0019#rekurzija).

## Obrazac može biti bilo koji

Nije ograničen na `Some` i `Ok`. Može da se rastavi i isečak:

```rust
fn edges(numbers: &[i32]) -> Option<(i32, i32)> {
    let [first, .., last] = numbers else {
        return None; // manje od dva elementa
    };
    Some((*first, *last))
}

assert_eq!(edges(&[3, 8, 5]), Some((3, 5)));
assert_eq!(edges(&[3]), None);
```

## Zamke

- **Tačka-zarez iza bloka.** Cela naredba je `let`, pa se završava sa `};`.
- **Greška se ne vidi u bloku.** Kod `let Ok(x) = ... else`, sadržaj `Err` nije dostupan. Ako poruka treba, koristi `match`.
- **Nepotreban za obično prosleđivanje.** Ako `else` samo vraća `None`, znak `?` je kraći.
