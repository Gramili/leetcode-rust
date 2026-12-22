---
title: split_at_mut
summary: Deli isečak na dva dela koji se ne preklapaju, pa oba mogu da se menjaju istovremeno.
related: split-at, isecak, mem-swap, swap-i-reverse, chunks, matrica, transponovanje, split-first, mem-take
docs: slice::split_at_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.split_at_mut
docs: slice::split_first_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.split_first_mut
docs: slice::get_disjoint_mut | https://doc.rust-lang.org/std/primitive.slice.html#method.get_disjoint_mut
---
## Problem

Rust ne dozvoljava dve promenljive reference u isti niz. Prevodilac ne upoređuje indekse, pa odbija i kod u kom su mesta očigledno različita:

```rust,compile_fail
let mut v = [1, 2, 3, 4];
let a = &mut v[0];
let b = &mut v[3]; // greška: v je već pozajmljen
*a += *b;
*b = 0;
```

## Rešenje

`split_at_mut(k)` vraća dva isečka: prvih k elemenata i sve ostale. Delovi se sigurno ne preklapaju, pa oba smeju da se menjaju u isto vreme:

```rust
let mut v = [1, 2, 3, 4, 5];
let (left, right) = v.split_at_mut(2);

assert_eq!(left, [1, 2]);
assert_eq!(right, [3, 4, 5]);

left[0] += right[2];
right[2] = 0;
assert_eq!(v, [6, 2, 3, 4, 0]);
```

```niz
delovi | [1] [2] (3) (4) (5)
indeks | 0 1 0 1 2
```

Indeksi u drugom delu **počinju ponovo od nule**. Element koji je bio na mestu i sada je na mestu i − k. To je najčešća greška pri upotrebi.

Ništa se ne kopira. Dobijaju se samo dva pogleda na istu memoriju.

## Dva reda matrice

Najčešća potreba je rad sa dva reda iste matrice. Da bi red r primio nešto iz reda iznad, preseci između njih:

```rust
let mut grid = vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]];

let (above, below) = grid.split_at_mut(2);
let (source, target) = (&above[1], &mut below[0]);
for (t, s) in target.iter_mut().zip(source) {
    *t += s; // red 2 dobija i vrednosti iz reda 1
}
assert_eq!(grid[2], [11, 13, 15]);
```

U zadatku [Rotate Image](problem:0048#obrni_transponuj) se tako menjaju brojevi između jednog reda i svih redova ispod njega. Gornji deo daje red koji se obrađuje, a donji sve redove sa kojima se menja.

Zamena elemenata koji ne mogu da se kopiraju ide zajedno sa [mem::swap](pojam:mem-swap):

```rust
let mut words = vec![vec![String::from("a"), String::from("b")],
                     vec![String::from("c"), String::from("d")]];
let (above, below) = words.split_at_mut(1);
std::mem::swap(&mut above[0][1], &mut below[0][0]);

assert_eq!(words, [["a", "c"], ["b", "d"]]);
```

## Kad je dovoljno nešto jednostavnije

- **Zamena dva elementa istog niza:** metoda `swap(i, j)`, opisana uz [swap i reverse](pojam:swap-i-reverse).
- **Brojevi.** Vrednost može da se pročita u promenljivu, pa upiše. Pozajmica se tada završi pre upisa:

```rust
let mut v = [1, 2, 3, 4];
let last = v[3]; // kopija, referenca više nije potrebna
v[0] += last;
assert_eq!(v, [5, 2, 3, 4]);
```

- **Svi delovi iste dužine:** [chunks_mut](pojam:chunks) daje ih redom.

## Srodne metode

| Metoda | Šta daje |
|---|---|
| `split_at(k)` | isto, samo za čitanje |
| `split_first_mut()` | prvi element i ostatak, ili `None` za prazan niz |
| `split_last_mut()` | poslednji element i ostatak |
| `split_at_mut_checked(k)` | `None` umesto prekida kad je k preveliko |
| `get_disjoint_mut([i, j])` | reference na nekoliko različitih mesta |

```rust
let mut v = [5, 1, 1, 1];
if let Some((first, rest)) = v.split_first_mut() {
    for x in rest {
        *x += *first;
    }
}
assert_eq!(v, [5, 6, 6, 6]);
```

`get_disjoint_mut` postoji od Rusta 1.86. Proverava da li su mesta različita tek pri izvršavanju, pa vraća `Result`:

```rust
let mut v = [1, 2, 3, 4];
if let Ok([a, b]) = v.get_disjoint_mut([0, 3]) {
    std::mem::swap(a, b);
}
assert_eq!(v, [4, 2, 3, 1]);
assert!(v.get_disjoint_mut([1, 1]).is_err());
```

## Kako to radi iznutra

Biblioteka koristi `unsafe` kod da napravi dva dela, jer ni sama ne može da ubedi prevodilac na drugi način. Razlika je što je taj kod proveren na jednom mestu, a spolja nudi funkciju koju je nemoguće pogrešno upotrebiti. To je tipičan primer kako Rust bezbedan kod gradi nad malim brojem nebezbednih delova.

## Na šta paziti

- **k veće od dužine prekida program.** `k == len` je dozvoljeno: drugi deo je tada prazan.
- **Pomereni indeksi** u drugom delu.
- **Delovi žive koliko i pozajmica.** Dok se koristi bilo koji od njih, polazni niz ne može da se dira direktno.

## Cena

O(1). Uz to često i pomaže brzini: kad petlja radi sa isečkom čija je dužina poznata, prevodilac lakše izbaci provere granica.
