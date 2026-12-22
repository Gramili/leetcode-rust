---
title: chunks_exact
summary: Seče isečak na susedne delove iste dužine, bez preklapanja; ostatak se preskače.
related: windows, isecak, step-by, zip, chunks
docs: slice::chunks_exact | https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_exact
docs: ChunksExact::remainder | https://doc.rust-lang.org/std/slice/struct.ChunksExact.html#method.remainder
---
## Šta radi

`chunks_exact(k)` deli isečak na susedne delove od po tačno `k` elemenata. Ako na kraju ostane manje od `k`, taj ostatak se ne daje:

```niz
chunks_exact(3) | [b] [a] [r] (f) (o) (o) ~t ~h
```

```rust
let text = b"barfooth";
let words: Vec<&[u8]> = text.chunks_exact(3).collect();
assert_eq!(words, [b"bar", b"foo"]);
```

Delovi su pogledi na isti niz, pa se ništa ne kopira.

## Kada je to baš ono što treba

Kad podaci imaju stalnu širinu: zapisi od po nekoliko brojeva, boje od tri bajta, reči iste dužine. U zadatku [Substring with Concatenation](problem:0030#gruba_sila) je svaki prozor tačno `broj reči · dužina reči` dug, pa ostatka nema, a svaki deo je jedna reč.

```rust
let colors = [255, 0, 0, 0, 128, 255];
let blue: Vec<i32> = colors.chunks_exact(3).map(|c| c[2]).collect();
assert_eq!(blue, [0, 255]);
```

## Ostatak nije izgubljen

Iterator ga čuva i daje metodom `remainder`:

```rust
let numbers = [1, 2, 3, 4, 5];
let parts = numbers.chunks_exact(2);
assert_eq!(parts.remainder(), [5]);
assert_eq!(parts.map(|p| p[0] * p[1]).sum::<i32>(), 2 + 12);
```

## Razlika od `chunks`

[chunks(k)](pojam:chunks) daje i poslednji, kraći deo. Zato u kodu koji čita `c[2]` može da prekine program baš na kraju, i to samo za neke dužine ulaza:

```rust
let numbers = [1, 2, 3, 4, 5];
let sizes: Vec<usize> = numbers.chunks(2).map(|c| c.len()).collect();
assert_eq!(sizes, [2, 2, 1]);
```

| | `chunks` | `chunks_exact` |
|---|---|---|
| Poslednji kraći deo | dobija se | preskače se |
| Dužina dela | najviše k | uvek k |
| Brzina | provera dužine u svakom krugu | kompajler zna dužinu, pa lakše obrađuje više elemenata odjednom |

## Od nekog drugog početka

Podela uvek kreće od početka isečka. Za drugačiju se prvo iseče:

```rust
let text = b"xfoobar";
let words: Vec<&[u8]> = text[1..].chunks_exact(3).collect();
assert_eq!(words, [b"foo", b"bar"]);
```

Kad je potreban samo **početak** svakog dela, a ne i sam deo, isto radi `(0..n).step_by(k)`, opisan na stranici [step_by](pojam:step-by).

## Na šta paziti

- **Tiho preskače kraj.** Ako ostatak nešto znači, proveri `remainder()` ili koristi `chunks`.
- **Dužina 0 prekida program.**
- **Delovi se ne preklapaju.** Ako treba da se preklapaju, to je [windows](pojam:windows).
