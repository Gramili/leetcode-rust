---
title: truncate
summary: Skrati Vec ili String na zadatu dužinu, a zauzetu memoriju zadrži.
related: push-i-pop, string, vec, vracanje-unazad, put-od-korena-do-lista, drain, splice, with-capacity, citanje-i-pisanje, resize
docs: String::truncate | https://doc.rust-lang.org/std/string/struct.String.html#method.truncate
docs: Vec::truncate | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.truncate
---
## Šta radi

`truncate(len)` ostavi prvih `len` elemenata, a sve iza njih odbaci. Postoji i za `Vec` i za `String`. Kod teksta je dužina u **bajtovima**, isto kao kod `len()`.

```rust
let mut numbers = vec![4, 7, 1, 9, 3];
numbers.truncate(2);
assert_eq!(numbers, [4, 7]);

let mut text = String::from("src/main.rs");
text.truncate(3);
assert_eq!(text, "src");
```

```niz
pre         | 4 7 [1] [9] [3]
truncate(2) | {4} {7} ~1 ~9 ~3
```

Argument je **nova dužina**, a ne broj elemenata koji se skidaju. Ako je veći od trenutne dužine, ne dešava se ništa, i to nije greška:

```rust
let mut numbers = vec![4, 7];
numbers.truncate(10);
assert_eq!(numbers, [4, 7]);
```

## Memorija ostaje

Menja se samo dužina. Kapacitet je isti, pa sledeće dodavanje piše po već zauzetom mestu:

```rust
let mut text = String::with_capacity(100);
text.push_str("neki tekst");
let room = text.capacity();
text.truncate(4);
assert_eq!(text, "neki");
assert_eq!(text.capacity(), room);
```

Zato je dobar za bafer koji se stalno puni i prazni. Ako memoriju zaista treba vratiti, posle ide `shrink_to_fit`.

Kod brojeva i teksta skraćivanje ne zavisi od toga koliko se odbacuje. Kad elementi sami nešto poseduju, na primer `Vec<String>`, svaki odbačen mora da se oslobodi, pa cena raste sa njihovim brojem.

## Zapamti dužinu, dopiši, skrati

Najvažnija upotreba je [vraćanje unazad](pojam:vracanje-unazad) kad jedan korak dodaje **promenljiv broj** elemenata. `pop` skida tačno jedan, pa bi moralo da se broji. Umesto toga se zapamti dužina pre dodavanja:

```rust
/// Ispisuje sve putanje; `text` je na izlasku isti kao na ulasku.
fn visit(name: &str, kids: &[&str], text: &mut String, out: &mut Vec<String>) {
    let before = text.len();
    text.push_str(name);
    out.push(text.clone());
    for kid in kids {
        let before = text.len();
        text.push('/');
        text.push_str(kid);
        out.push(text.clone());
        text.truncate(before); // skida i kosu crtu i ime
    }
    text.truncate(before);
}

let (mut text, mut out) = (String::new(), Vec::new());
visit("src", &["lib.rs", "main.rs"], &mut text, &mut out);
assert_eq!(out, ["src", "src/lib.rs", "src/main.rs"]);
assert!(text.is_empty());
```

Na delu je u zadatku [Binary Tree Paths](problem:0257#zajednicki), gde čvor u tekst doda od jednog do šest znakova. Kad obilazak ne ide rekurzijom, isti poziv se radi pre upisa umesto posle, kao kod [steka sa dubinom](problem:0113#dubina).

## Odsecanje viška na kraju

Druga česta upotreba je posle prolaza koji u istom nizu [čita i piše](pojam:citanje-i-pisanje). Dobri elementi su skupljeni na početku, a iza njih su ostaci:

```rust
let mut numbers = vec![3, 0, 5, 0, 8];
let mut write = 0;
for read in 0..numbers.len() {
    if numbers[read] != 0 {
        numbers[write] = numbers[read];
        write += 1;
    }
}
numbers.truncate(write);
assert_eq!(numbers, [3, 5, 8]);
```

Isto važi i za „prvih k“: sortiraj, pa `truncate(k)`.

## Šta umesto njega

| Potrebno je | Uzmi |
|---|---|
| skini poslednji i vrati ga | `pop` |
| odbaci sve | `clear`, isto što i `truncate(0)` |
| odbačeni deo je i dalje potreban | `split_off(len)`, vraća ga kao nov niz |
| izbaci nešto iz sredine | [drain](pojam:drain) |
| samo gledaj kraći deo, bez izmene | `&numbers[..len]` |

## Na šta paziti

- **Sredina znaka.** Kod teksta dužina mora da padne na granicu znaka. Slovo `č` zauzima dva bajta, pa skraćivanje usred njega prekida program. Dužina zapamćena sa `text.len()` je uvek ispravna granica, dokle god se tekst posle toga samo dopisivao.
- **Zamena dužine i broja.** Za skidanje poslednja tri elementa treba `truncate(len - 3)`, a kad ih ima manje od tri, oduzimanje pukne. Tada pomaže `len.saturating_sub(3)`.
- **Izlazak pre skraćivanja.** `return` ili `?` između dopisivanja i `truncate` ostavi višak u zajedničkom baferu.

```rust,should_panic
let mut text = String::from("čaj");
text.truncate(1); // usred slova č
```
