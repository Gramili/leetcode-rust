---
title: split_first and split_last
summary: Rastavljaju isečak na jedan krajnji element i sve ostale, a za prazan vraćaju None.
related: split-at, sabloni-isecaka, split-at-mut, isecak, let-else, last-mut, rekurzija
docs: slice::split_first | https://doc.rust-lang.org/std/primitive.slice.html#method.split_first
docs: slice::split_first_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.split_first_mut
docs: slice::split_last | https://doc.rust-lang.org/std/primitive.slice.html#method.split_last
---
## Šta rade

`split_first` od [isečka](pojam:isecak) napravi par: referencu na prvi element i isečak svih ostalih. `split_last` radi isto sa drugog kraja, i **poslednji element stavlja na prvo mesto** u paru.

```rust
let nums = [4, 7, 1, 9];
assert_eq!(nums.split_first(), Some((&4, &[7, 1, 9][..])));
assert_eq!(nums.split_last(), Some((&9, &[4, 7, 1][..])));
```

```niz
split_first | {4}:prvi [7] [1] [9]
split_last  | [4] [7] [1] {9}:poslednji
```

Ništa se ne kopira: oba dela gledaju u isti niz.

## Prazan isečak

Prazan niz nema prvi element, pa je rezultat `None`. Zato se ne može zaboraviti na taj slučaj, kao što može kod `nums[0]`:

```rust
fn largest(nums: &[i32]) -> Option<i32> {
    let (first, rest) = nums.split_first()?;
    Some(rest.iter().fold(*first, |best, &x| best.max(x)))
}

assert_eq!(largest(&[3, 8, 5]), Some(8));
assert_eq!(largest(&[]), None);
```

Kod niza od jednog elementa ostatak je prazan isečak, i to nije greška:

```rust
assert_eq!([5].split_first(), Some((&5, &[][..])));
```

## Menjanje oba dela

`split_first_mut` daje promenljive reference. Pošto se delovi ne preklapaju, smeju da se menjaju i čitaju u isto vreme. Sa indeksima se to ne prevodi:

```rust,compile_fail
let mut grid = vec![vec![1, 2], vec![3, 4]];
let top = &mut grid[0];
for row in &grid[1..] { // greška: grid je već pozajmljen
    top[0] += row[0];
}
```

```rust
let mut grid = vec![vec![1, 2], vec![3, 4], vec![5, 6]];
if let Some((top, rest)) = grid.split_first_mut() {
    // Prvi red skuplja zbir ostalih.
    for row in rest.iter() {
        for (sum, value) in top.iter_mut().zip(row) {
            *sum += value;
        }
    }
}
assert_eq!(grid[0], [9, 12]);
```

Ovako se u zadatku [Set Matrix Zeroes](problem:0073#prvi_red_kolona) piše u prvi red dok se ostali čitaju. Ista metoda nad svakim redom izdvaja njegovo prvo polje, u kom stoji oznaka.

## Isto preko šablona

[Šabloni isečaka](pojam:sabloni-isecaka) kažu isto, i obično kraće:

```rust
let nums = [4, 7, 1];
if let [first, rest @ ..] = nums.as_slice() {
    assert_eq!((*first, rest), (4, &[7, 1][..]));
}
```

Šablon je prirodniji u `match`, i kad treba izdvojiti više elemenata odjednom. Metoda je zgodnija kad se rezultat odmah prosleđuje dalje, na primer kroz [?](pojam:operator-upitnik).

## Rekurzija po nizu

„Uradi nešto sa prvim, pa isto sa ostatkom“ je osnovni oblik [rekurzije](pojam:rekurzija) nad nizom:

```rust
fn is_sorted(nums: &[i32]) -> bool {
    match nums.split_first() {
        Some((first, rest)) => {
            rest.first().is_none_or(|next| first <= next) && is_sorted(rest)
        }
        None => true,
    }
}

assert!(is_sorted(&[1, 2, 2, 9]));
assert!(!is_sorted(&[1, 3, 2]));
```

Za dug niz je petlja bolja, jer svaki poziv troši mesto na steku.

## Kada šta

| Treba | Metoda |
|---|---|
| samo krajnji element | `first`, `last` |
| krajnji element i ostatak | `split_first`, `split_last` |
| podela na proizvoljnom mestu | `split_at` |
| dva dela koja se menjaju | [split_at_mut](pojam:split-at-mut), `split_first_mut` |

## Cena

Stalna je, O(1), bez obzira na dužinu niza. Pravi se samo nov opis isečka: adresa i dužina.
