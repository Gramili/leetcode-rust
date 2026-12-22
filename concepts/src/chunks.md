---
title: chunks
summary: Deli niz na uzastopne komade iste veličine, bez kopiranja i bez računanja indeksa.
related: isecak, step-by, zip, vec, enumerate, chunks-exact, chunk-by, mnozenje-na-papiru
docs: slice::chunks | https://doc.rust-lang.org/std/primitive.slice.html#method.chunks
docs: slice::chunks_exact | https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_exact
docs: slice::chunks_exact_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.chunks_exact_mut
docs: slice::windows | https://doc.rust-lang.org/std/primitive.slice.html#method.windows
---
## Šta radi

`chunks(k)` prolazi kroz niz u koracima od po k elemenata i svaki put daje [isečak](pojam:isecak) na sledeći komad. Komadi se ne preklapaju, a ako dužina nije deljiva sa k, poslednji je kraći.

```niz
chunks(3) | [5] [2] [9] (4) (7) (1) {8}
```

```rust
let v = [5, 2, 9, 4, 7, 1, 8];
let parts: Vec<&[i32]> = v.chunks(3).collect();

assert_eq!(parts, [&[5, 2, 9][..], &[4, 7, 1], &[8]]);
```

Ništa se ne kopira. Svaki komad je samo pogled na deo istog niza: početak i dužina.

## Porodica metoda

| Metoda | Kraći komad na kraju | Sme da menja elemente |
|---|---|---|
| `chunks(k)` | daje ga | ne |
| `chunks_mut(k)` | daje ga | da |
| `chunks_exact(k)` | izostavlja ga | ne |
| `chunks_exact_mut(k)` | izostavlja ga | da |

Postoje i `rchunks` i njegove varijante, koje broje od kraja niza, pa je kraći komad na početku. Tako se u zadatku [Multiply Strings](problem:0043#blokovi) broj seče na blokove od osam cifara, počevši od jedinica.

## Kad je poslednji komad nepotpun

Izbor između običnog i `exact` oblika je pitanje šta treba uraditi sa viškom. U zadatku [Reverse Nodes in k-Group](problem:0025#niz) se obrću samo **potpune** grupe, a ostatak se ne dira. To je tačno ponašanje metode `chunks_exact_mut`:

```rust
let mut v = [5, 2, 9, 4, 7, 1, 8];
for group in v.chunks_exact_mut(3) {
    group.reverse();
}
assert_eq!(v, [9, 2, 5, 1, 7, 4, 8]); // 8 je ostalo na mestu
```

Da je tu `chunks_mut`, i poslednji komad bi bio obrnut. Kad je u njemu jedan element, greška se ne vidi, a kad su dva, vidi se:

```rust
let mut v = [1, 2, 3, 4, 5];
for group in v.chunks_mut(3) {
    group.reverse();
}
assert_eq!(v, [3, 2, 1, 5, 4]); // i nepotpuna grupa je obrnuta
```

Izostavljeni deo nije izgubljen. Daje ga `remainder`:

```rust
let v = [5, 2, 9, 4, 7, 1, 8];
let chunks = v.chunks_exact(3);
assert_eq!(chunks.remainder(), [8]);
assert_eq!(chunks.len(), 2); // broj potpunih komada
```

## Zamena suseda

Sa komadima od dva elementa se susedi zamene bez ijednog indeksa iz spoljnog niza. Tako radi [prvo rešenje](problem:0024#niz) zadatka Swap Nodes in Pairs:

```rust
let mut v = ['a', 'b', 'c', 'd', 'e'];
for pair in v.chunks_exact_mut(2) {
    pair.swap(0, 1);
}
assert_eq!(v, ['b', 'a', 'd', 'c', 'e']);
```

Indeksi 0 i 1 ovde sigurno postoje, jer svaki komad ima tačno dva elementa. Sa `chunks_mut(2)` bi poslednji komad imao samo jedan, pa bi `swap(0, 1)` prekinuo program.

## Zašto ne petlja sa indeksima

Isto bi moglo i ovako:

```rust
let mut v = [1, 2, 3, 4, 5];
let mut i = 0;
while i + 1 < v.len() {
    v.swap(i, i + 1);
    i += 2;
}
assert_eq!(v, [2, 1, 4, 3, 5]);
```

Radi, ali uslov petlje mora da se smisli, i tu se lako pogreši za jedan. `chunks_exact_mut` ga ima u sebi. Uz to kompajler zna dužinu svakog komada, pa često izostavi provere granica.

## Više promenljivih komada odjednom

Dve promenljive reference na isti niz nisu dozvoljene, ali komadi se ne preklapaju, pa ih može postojati više u isto vreme:

```rust
let mut v = [1, 2, 3, 4];
let mut halves = v.chunks_mut(2);
let a = halves.next().unwrap();
let b = halves.next().unwrap();
a.swap_with_slice(b); // obe polovine se menjaju odjednom
assert_eq!(v, [3, 4, 1, 2]);
```

Zato je to i uobičajen način da se posao podeli na više jezgara: svako dobije svoj komad.

## chunks ili windows

`windows(k)` takođe daje isečke dužine k, ali se oni **preklapaju**: svaki sledeći kreće jedno mesto dalje.

```rust
let v = [1, 2, 3, 4];
assert_eq!(v.chunks(2).count(), 2); // 1 2 | 3 4
assert_eq!(v.windows(2).count(), 3); // 1 2 | 2 3 | 3 4

let rising = v.windows(2).all(|w| w[0] < w[1]);
assert!(rising);
```

Za poređenje suseda treba `windows`, a za podelu na grupe `chunks`.

## Na šta paziti

- **Veličina 0 prekida program.** Komad bez elemenata nema smisla, pa metoda to odbija. Ako veličina dolazi spolja, proveri je.
- **Radi samo nad nizovima.** Povezana lista i običan iterator nemaju `chunks`, jer elementi nisu jedan do drugog u memoriji. Zato se u zadacima 24 i 25 čvorovi prvo prebace u `Vec`.
- **Kod teksta radi nad bajtovima.** `s.as_bytes().chunks(k)` može da preseče slovo koje zauzima dva bajta.
