---
title: Option::replace
summary: Upiše novu vrednost u Option, a vrati onu koja je tu bila.
related: take, option-insert, mem-replace, is-some-and-i-is-none-or, obilazak-stabla
docs: Option::replace | https://doc.rust-lang.org/std/option/enum.Option.html#method.replace
docs: Option::insert | https://doc.rust-lang.org/std/option/enum.Option.html#method.insert
---
## Šta radi

`slot.replace(x)` radi dve stvari u jednom potezu: u `slot` upiše `Some(x)`, a vrati ono što je u njemu bilo. Ako je bio prazan, vrati `None`.

```rust
let mut slot = None;
assert_eq!(slot.replace(1), None); // pre toga nije bilo ničega
assert_eq!(slot.replace(2), Some(1)); // izašla je stara vrednost
assert_eq!(slot, Some(2)); // a ostala je nova
```

## Čemu služi

Najčešće kad se elementi redom porede sa **prethodnim**. Bez ove metode postoje tri koraka, i njihov redosled je lako pobrkati: pročitaj prethodni, uporedi, upiši novi. Ovako je to jedan izraz:

```rust
fn grows(values: &[i32]) -> bool {
    let mut previous = None;
    values.iter().all(|&x| previous.replace(x).is_none_or(|p| p < x))
}

assert!(grows(&[1, 4, 9]));
assert!(!grows(&[1, 9, 4]));
assert!(!grows(&[3, 3])); // strogo
assert!(grows(&[i32::MIN])); // prvi nema prethodnika, pa je uvek u redu
```

Za niz bi bio kraći [windows](pojam:windows). Kod stabla niza nema, pa prethodni mora negde da se pamti. Tako se proverava stablo pretrage u zadatku [98](problem:0098#prethodni), a u zadatku [99](problem:0099#padovi) se umesto vrednosti pamti ceo čvor.

## Zašto Option, a ne neki vrlo mali broj

Uobičajena prečica je `let mut previous = i32::MIN`. Ona pogreši čim u podacima stoji baš taj broj. `None` nije nijedan broj, pa ne može da se pobrka sa podatkom.

## Rođaci

| Poziv | U mestu ostaje | Vraća |
|---|---|---|
| `slot.replace(x)` | `Some(x)` | staru vrednost |
| `slot.take()` | `None` | staru vrednost |
| `slot.insert(x)` | `Some(x)` | referencu na novu |
| `std::mem::replace(&mut slot, y)` | `y`, bilo koji `Option` | staru vrednost |

Vidi [take](pojam:take) i [mem::replace](pojam:mem-replace). Ako stara vrednost nije potrebna, dovoljno je `slot = Some(x)`.

## Na šta paziti

- **Vrednost se menja i kad poređenje ne uspe.** Upis je već obavljen pre nego što se rezultat pogleda. Kad stara vrednost treba da ostane, prvo uporedi, pa upiši.
- **Isto ime, drugi posao.** `str::replace` zamenjuje delove teksta, a `RefCell::replace` sadržaj ćelije. Koji se poziva, zavisi od tipa ispred tačke.
