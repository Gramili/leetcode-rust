---
title: Slice
serbian: Isečak
summary: Pogled na uzastopni deo niza, &[T]: samo početak i dužina, bez kopiranja elemenata.
related: split-at, niz, vec, sabloni-isecaka, zivotni-vek, as-bytes, partition-point, windows, chunks, chunks-exact, swap-i-reverse, chunk-by, split, split-at-mut, extend, fill, rotate-left-i-rotate-right, copy-from-slice, get
docs: Tip slice i sve njegove metode | https://doc.rust-lang.org/std/primitive.slice.html
docs: Isečci (knjiga) | https://doc.rust-lang.org/book/ch04-03-slices.html
---
## Šta je

Isečak `&[T]` ne sadrži elemente, nego pokazuje na njih. Čuva samo dve stvari: gde počinje i koliko je dugačak. Zato je pravljenje isečka besplatno, koliko god niz bio velik.

```niz
niz | 10 20 30 40 50
&niz[1..4] | ~10 [20] [30] [40] ~50
```

```rust
let numbers = vec![10, 20, 30, 40, 50];
let part = &numbers[1..4];

assert_eq!(part, [20, 30, 40]);
assert_eq!(part.len(), 3);
assert_eq!(part[0], 20); // isečak ima svoje indekse, od nule
```

## Granice

Desna granica nije uključena, pa je dužina prosto razlika. Granice mogu i da se izostave:

```rust
let n = [1, 2, 3, 4, 5];

assert_eq!(&n[2..], [3, 4, 5]); // od drugog do kraja
assert_eq!(&n[..2], [1, 2]); // prva dva
assert_eq!(&n[1..=3], [2, 3, 4]); // uključena desna granica
assert_eq!(&n[5..], [0; 0]); // prazan isečak je dozvoljen
```

Početak sme da bude jednak dužini i tada je isečak prazan. Veći od toga prekida program. Ako granica nije sigurna, `get` vraća `Option`:

```rust
let n = [1, 2, 3];
assert_eq!(n.get(1..9), None);
assert_eq!(n.get(1..), Some(&[2, 3][..]));
```

## Odbacivanje sa početka

Isečak može da se skraćuje tako što se ista promenljiva postavi na uži pogled. Ništa se ne briše i ne pomera, pa je korak O(1). Kod `Vec` bi `remove(0)` pomerio sve ostale elemente.

```rust
let data = [3, 5, 8, 13];
let mut rest = &data[..];

rest = &rest[2..]; // „odbaci prva dva“
assert_eq!(rest, [8, 13]);
assert_eq!(data.len(), 4); // niz je isti
```

Na tome počiva [odbacivanje do k-tog elementa](problem:0004#k_ti) u zadatku Median of Two Sorted Arrays: svaki krug samo pomeri početak jednog od dva pogleda.

## Parametar funkcije

Funkcija koja samo čita treba da prima `&[T]`, a ne `&Vec<T>`. Tada radi i za niz, i za `Vec`, i za njihov deo:

```rust
fn sum(numbers: &[i32]) -> i32 {
    numbers.iter().sum()
}

let v = vec![1, 2, 3];
assert_eq!(sum(&v), 6); // ceo Vec
assert_eq!(sum(&v[1..]), 5); // deo
assert_eq!(sum(&[4, 4]), 8); // običan niz
```

## Korisne metode

```rust
let n = [4, 8, 15, 16, 23, 42];

// Susedni parovi.
assert!(n.windows(2).all(|pair| pair[0] < pair[1]));

// Delovi od po četiri; poslednji može da bude kraći.
assert_eq!(n.chunks(4).count(), 2);

// Podela na dva pogleda.
let (left, right) = n.split_at(2);
assert_eq!((left.len(), right.len()), (2, 4));

// Prvi element i ostatak.
if let Some((first, rest)) = n.split_first() {
    assert_eq!((*first, rest.len()), (4, 5));
}
```

Ako se isečak rastavlja prema obliku, zgodniji su [šabloni isečaka](pojam:sabloni-isecaka).

## Promenljiv isečak

`&mut [T]` dozvoljava izmenu elemenata, ali ne i dužine. Dodavanje i brisanje ostaju posao za [Vec](pojam:vec).

```rust
let mut n = [5, 1, 4, 2];
n[1..].sort(); // sortira samo rep
assert_eq!(n, [5, 1, 2, 4]);
```

Dva promenljiva isečka istog niza ne mogu da postoje istovremeno, osim ako se vidi da se ne preklapaju. Zato postoji `split_at_mut`.

## Zamka: isečak drži niz

Dok postoji pogled, niz ne može da se menja. Inače bi pogled mogao da pokazuje na memoriju koja je u međuvremenu premeštena:

```rust,compile_fail
let mut v = vec![1, 2, 3];
let first = &v[..1];
v.push(4); // greška: v je pozajmljen
println!("{first:?}");
```

Koliko dugo pogled sme da postoji, opisuje njegov [životni vek](pojam:zivotni-vek).

## Tekst

Deo teksta je `&str`, i za njega važi sve isto, uz jednu razliku: granice su bajtovi i moraju da padnu između znakova. Kad se zna da je tekst ASCII, lakše je raditi sa [bajtovima](pojam:as-bytes).
