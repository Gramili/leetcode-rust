---
title: mem::swap
summary: Zameni sadržaj dve promenljive, bez kopiranja podataka na koje pokazuju.
related: take, vec, mut-option, spajanje-sortiranih-nizova, swap-i-reverse, split-at-mut, transponovanje, mem-take, mem-replace
docs: std::mem::swap | https://doc.rust-lang.org/std/mem/fn.swap.html
docs: std::mem::replace | https://doc.rust-lang.org/std/mem/fn.replace.html
docs: slice::swap | https://doc.rust-lang.org/std/primitive.slice.html#method.swap
---
## Šta radi

`std::mem::swap` prima dve promenljive reference i zameni ono što je na tim mestima. Posle poziva prva promenljiva ima ono što je imala druga, i obrnuto.

```niz
pre | (3,8):a [2,7,11]:b
posle | [2,7,11]:a (3,8):b
```

```rust
let mut a = vec![3, 8];
let mut b = vec![2, 7, 11];

std::mem::swap(&mut a, &mut b);

assert_eq!(a, [2, 7, 11]);
assert_eq!(b, [3, 8]);
```

## Koliko košta

Zamenjuju se same promenljive, a ne podaci na heap-u. `Vec` se sastoji od pokazivača, dužine i kapaciteta, pa se zamene samo ta tri broja. Niz od milion elemenata se zato zameni jednako brzo kao prazan:

```rust
let mut a = vec![0; 1000];
let mut b = Vec::new();
let data = a.as_ptr();

std::mem::swap(&mut a, &mut b);
assert_eq!(b.as_ptr(), data); // isti podaci na istoj adresi
assert!(a.is_empty());
```

Izuzetak su nizovi stalne dužine, kao `[i32; 1000]`. Njihov sadržaj je deo same promenljive, pa se mora premestiti ceo.

## Primer: kraći niz neka bude prvi

Neki algoritmi su jednostavniji ili brži ako se zna koji je od dva ulaza kraći. Umesto dva odvojena slučaja, ulazi se po potrebi zamene, i ostatak koda piše se samo jednom:

```rust
type Pair = (Vec<i32>, Vec<i32>);

fn shorter_first((mut a, mut b): Pair) -> Pair {
    if a.len() > b.len() {
        std::mem::swap(&mut a, &mut b);
    }
    (a, b)
}

let (a, b) = shorter_first((vec![1, 2, 3], vec![9]));
assert_eq!(a, [9]);
assert_eq!(b, [1, 2, 3]);
```

Tako počinje izabrano rešenje za [Median of Two Sorted Arrays](problem:0004#podela). Zamena je ispravna zato što medijana ne zavisi od toga koji je niz prvi.

Druga česta upotreba su dva spiska koja se smenjuju: trenutni i sledeći. Posle svakog koraka se zamene, pa se stari isprazni i ponovo puni, bez novog zauzimanja memorije. Tako radi [automat](problem:0010#automat) u zadatku Regular Expression Matching.

## Zašto ne preko pomoćne promenljive

U drugim jezicima se piše `temp = a; a = b; b = temp`. To radi i u Rustu, dok su `a` i `b` obične promenljive. Iza reference ne može, jer se vrednost ne sme izneti iz pozajmljenog mesta:

```rust,compile_fail
fn exchange(a: &mut Vec<i32>, b: &mut Vec<i32>) {
    let temp = *a; // greška: ne može se izneti iz reference
    *a = *b;
    *b = temp;
}
```

`mem::swap` nijedno mesto ni u jednom trenutku ne ostavlja prazno, pa to pravilo nije narušeno.

## Srodne funkcije

| Funkcija | Šta radi |
|---|---|
| `mem::swap(&mut a, &mut b)` | Zameni dva mesta |
| `mem::replace(&mut a, x)` | Upiše `x`, a vrati staru vrednost |
| `mem::take(&mut a)` | Upiše podrazumevanu vrednost, a vrati staru |
| `v.swap(i, j)` | Zameni dva elementa istog niza |

```rust
let mut a = String::from("staro");
let old = std::mem::replace(&mut a, String::from("novo"));
assert_eq!((old.as_str(), a.as_str()), ("staro", "novo"));

let mut v = [10, 20, 30];
v.swap(0, 2);
assert_eq!(v, [30, 20, 10]);
```

## Na šta paziti

- Za dva elementa **istog** niza `mem::swap(&mut v[0], &mut v[2])` se ne prevodi, jer bi bile potrebne dve promenljive reference na isti niz. Za to postoji `v.swap(0, 2)`.
- Obe strane moraju da budu istog tipa i obe promenljive označene sa `mut`.
- Za proste brojeve je čitljivija dodela torke: `(a, b) = (b, a)`.

U zadatku [Merge Two Sorted Lists](problem:0021#zamena) se jednom zamenom premeste celi ostaci dve liste, ma koliko bili dugi.

U zadatku [Count and Say](problem:0038#dva_niza) dva niza posle svakog člana menjaju uloge, pa se memorija koristi ponovo.
