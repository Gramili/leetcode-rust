---
title: Vec::remove
summary: Vadi element sa zadatog mesta i pomera sve iza njega za jedno ulevo, pa redosled ostaje isti.
related: vec-insert, swap-remove, retain, vec, push-i-pop, vecdeque, isecak, drain
docs: Vec::remove | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.remove
docs: Vec::drain | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.drain
---
## Šta radi

`remove(i)` izvadi element sa mesta `i`, vrati ga, i zatvori rupu. Svi iza njega se pomere za jedno mesto ulevo.

```rust
let mut rest = vec!['1', '2', '3', '4'];
let taken = rest.remove(1);

assert_eq!(taken, '2');
assert_eq!(rest, ['1', '3', '4']);
```

```niz
pre    | 1 [2] 3 4
posle  | 1 (3) (4) _
```

Element se vraća **u vlasništvo**. Za `String` ili `Vec` to znači da se ništa ne kopira, samo se premešta zapis o njemu.

## Zašto je redosled važan

Postoji i brža metoda, [swap_remove](pojam:swap-remove), koja na upražnjeno mesto dovede poslednji element. Ona kvari redosled. Kad je spisak sortiran i mora da ostane takav, `remove` je pravi izbor.

Primer je zadatak [Permutation Sequence](problem:0060#blokovi). Iz spiska neupotrebljenih cifara se stalno uzima „i-ta po veličini“. To je cifra na mestu i samo dok je spisak sortiran:

```rust
let mut rest = vec!['1', '2', '3', '4'];
let mut order = String::new();
for at in [1, 2, 1, 0] {
    order.push(rest.remove(at));
}

assert_eq!(order, "2431");
assert!(rest.is_empty());
```

Sa `swap_remove` bi posle prvog koraka spisak bio 1, 4, 3, i sledeće mesto 2 bi dalo trojku umesto četvorke.

## Koliko košta

Pomera se sve iza mesta `i`, pa je cena O(n − i). Vađenje poslednjeg je skoro besplatno, a prvog najskuplje.

Pomeranje je samo prepisivanje memorije u komadu, pa za nekoliko desetina elemenata traje nanosekunde. Problem nastaje tek u petlji nad dugim nizom:

```rust
// Sporo: svako vađenje sa početka pomera sve ostale, ukupno O(n²).
let mut queue = vec![1, 2, 3, 4];
let mut seen = Vec::new();
while !queue.is_empty() {
    seen.push(queue.remove(0));
}
assert_eq!(seen, [1, 2, 3, 4]);
```

Šta uzeti umesto toga:

| Potrebno je | Bolje od `remove` u petlji |
|---|---|
| uzimanje sa početka | [VecDeque](pojam:vecdeque) i `pop_front`, ili obična petlja `for` |
| izbacivanje svih koji ispunjavaju uslov | [retain](pojam:retain) |
| izbacivanje celog dela | `drain(od..do)` |
| izbacivanje kad redosled nije bitan | [swap_remove](pojam:swap-remove) |
| uzimanje sa kraja | `pop` |

```rust
let mut nums = vec![10, 11, 12, 13, 14];
let middle: Vec<i32> = nums.drain(1..3).collect();

assert_eq!(middle, [11, 12]);
assert_eq!(nums, [10, 13, 14]);
```

`drain` sve preostale pomeri **jednom**, ma koliko elemenata izbacio.

## Kad su elementi veliki

Kod `Vec<Vec<i32>>` se ne pomeraju brojevi, nego zapisi o redovima: gde je red, koliko je dug i koliko ima mesta. Zato u zadatku [Spiral Matrix](problem:0054#skini_okreni) skidanje gornjeg reda sa `remove(0)` košta malo, ma koliko kolona bilo:

```rust
let mut grid = vec![vec![1, 2, 3], vec![4, 5, 6]];
let top = grid.remove(0);

assert_eq!(top, [1, 2, 3]);
assert_eq!(grid, [[4, 5, 6]]);
```

## Zamke

- **Mesto mora da postoji.** Inače program staje. Ne vraća se `Option`, za razliku od `pop`:

```rust,should_panic
let mut nums = vec![1, 2];
nums.remove(2); // dužina je 2, poslednje mesto je 1
```

- **Preskočen element.** U petlji sa indeksom, posle `remove(i)` na mestu `i` stoji sledeći element. Ako se `i` ipak uveća, taj se nikad ne pogleda. Isto važi i za `swap_remove`.
- **Mesto, a ne vrednost.** `nums.remove(3)` vadi element **na mestu** 3, a ne broj 3. Kad se zna samo vrednost, prvo ide `position`:

```rust
let mut nums = vec![5, 3, 8];
if let Some(at) = nums.iter().position(|&x| x == 3) {
    nums.remove(at);
}
assert_eq!(nums, [5, 8]);
```

- **HashMap::remove je nešto drugo.** Tamo se zadaje ključ, i vraća se `Option`.

## Suprotan smer

[Vec::insert](pojam:vec-insert) ubacuje element i pomera ostale udesno. `insert(i, x)` pa `remove(i)` vraća niz na staro.
