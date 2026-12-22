---
title: i32::MIN and i32::MAX
summary: Najmanja i najveća vrednost tipa, zgodne kao zamena za „manje od svega“ i „veće od svega“.
related: matematika, saturating-mul, ordering, unsigned-abs
docs: i32::MIN | https://doc.rust-lang.org/std/primitive.i32.html#associatedconstant.MIN
docs: i32::MAX | https://doc.rust-lang.org/std/primitive.i32.html#associatedconstant.MAX
docs: Celobrojni tipovi (knjiga) | https://doc.rust-lang.org/book/ch03-02-data-types.html#integer-types
---
## Šta su

Svaki brojevni tip ima najmanju i najveću vrednost, i one su dostupne kao konstante:

```rust
assert_eq!(i32::MIN, -2_147_483_648);
assert_eq!(i32::MAX, 2_147_483_647);
assert_eq!(u8::MAX, 255);
assert_eq!(usize::MIN, 0);
```

Primeti da granice nisu simetrične: negativnih brojeva ima jedan više. Zato `-i32::MIN` ne postoji u istom tipu:

```rust
assert_eq!(i32::MIN.checked_neg(), None);
assert_eq!(i32::MIN.checked_abs(), None);
```

## Prva upotreba: početna vrednost

Kad se traži najmanji element, sa čim uporediti prvi? Ako se krene od nule, rezultat je pogrešan čim su svi brojevi veći od nule. `i32::MAX` nema taj problem, jer nijedan `i32` nije veći od njega:

```rust
let numbers = [8, 3, 11];

let mut smallest = i32::MAX;
for &x in &numbers {
    smallest = smallest.min(x);
}
assert_eq!(smallest, 3);
```

Obrnuto, za najveći element se kreće od `i32::MIN`. U svakodnevnom kodu je ipak bolje `numbers.iter().min()`. Ta metoda vraća `Option`, pa se prazan niz ne može pomešati sa pravim odgovorom.

## Druga upotreba: stražar

**Stražar** (engleski: *sentinel*) je zamišljen element koji se doda na ivicu, da ivica ne bi bila poseban slučaj. Kad iza poslednjeg elementa nema ničega, pravimo se da tu stoji nešto veće od svega:

```niz
niz sa stražarima | ~MIN 2 7 11 ~MAX
```

```rust
/// Da li broj x može da stoji na mestu i, a da niz ostane uređen?
fn fits(sorted: &[i32], i: usize, x: i32) -> bool {
    let before = if i > 0 { sorted[i - 1] } else { i32::MIN };
    let after = if i < sorted.len() { sorted[i] } else { i32::MAX };
    before <= x && x <= after
}

let sorted = [2, 7, 11];
assert!(fits(&sorted, 0, -5)); // ispred prvog
assert!(fits(&sorted, 3, 99)); // iza poslednjeg
assert!(!fits(&sorted, 1, 99));
```

Uslov na kraju je isti i u sredini i na ivicama. Tako u zadatku [Median of Two Sorted Arrays](problem:0004#podela) četiri suseda podele uvek imaju vrednost, čak i kad je jedna strana prazna.

## Da li stražar može da se pomeša sa podatkom

Može, ako se i sam `i32::MAX` pojavi u nizu. Da li je to problem, zavisi od poređenja. U primeru iznad se pita `x <= after`, i za `x = i32::MAX` odgovor je tačan bez obzira na to da li je `after` podatak ili stražar.

Kad se, međutim, po vrednosti zaključuje „ovde nema ničega“, zabuna je moguća. Tada je pravi izbor `Option`:

```rust
let sorted = [2, 7, i32::MAX];
assert_eq!(sorted.get(2), Some(&i32::MAX)); // postoji
assert_eq!(sorted.get(3), None);            // ne postoji
```

## Na šta paziti

- **Račun sa graničnom vrednošću.** `i32::MAX + 1` u razvojnoj verziji prekida program, a u `--release` verziji podrazumevano postaje `i32::MIN`. Ako se na stražara nešto dodaje, koristi `saturating_add` ili manju vrednost.
- **Decimalni brojevi.** `f64::MAX` je najveći konačan broj, ali postoji i veća vrednost: `f64::INFINITY`. Za početnu vrednost je beskonačnost bolji izbor.

```rust
assert_eq!(i32::MAX.saturating_add(1), i32::MAX);
assert!(f64::INFINITY > f64::MAX);
```
