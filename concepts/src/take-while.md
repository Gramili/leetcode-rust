---
title: take_while
summary: Uzima elemente sa početka dok uslov važi i staje na prvom za koji ne važi.
related: take, zip, while-let, binarna-pretraga, scan, any-i-all, peekable
docs: Iterator::take_while | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.take_while
docs: Iterator::skip_while | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.skip_while
docs: Iterator::map_while | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.map_while
---
## Šta radi

`take_while(uslov)` propušta elemente dok je uslov tačan. Prvi za koji nije tačan završava iterator, i posle njega se ništa ne gleda.

```niz
uslov: manje od 5 | {1} {3} (7) ~2 ~4
```

```rust
let small: Vec<i32> = [1, 3, 7, 2, 4].into_iter().take_while(|&x| x < 5).collect();
assert_eq!(small, [1, 3]); // 2 i 4 su manji, ali su posle 7
```

## Nije isto što i filter

`filter` pregleda sve elemente i zadržava odgovarajuće, gde god da su. `take_while` uzima samo **neprekidan početak**:

```rust
let n = [1, 3, 7, 2, 4];
let all: Vec<_> = n.iter().filter(|&&x| x < 5).collect();
let start: Vec<_> = n.iter().take_while(|&&x| x < 5).collect();

assert_eq!(all.len(), 4);
assert_eq!(start.len(), 2);
```

Zamena jednog drugim je česta greška. Na primer, zajednički prefiks reči `axcd` i `abcd` je `a`. Sa `filter` bi se prebrojala sva jednaka mesta, njih tri.

## Koliko ih ima na početku

Uz `count` se dobija dužina početka koji ispunjava uslov. To je isto što i indeks prvog koji ga **ne** ispunjava:

```rust
let text = "042kg";
let digits = text.bytes().take_while(u8::is_ascii_digit).count();

assert_eq!(digits, 3);
assert_eq!(&text[..digits], "042");
```

Ovako se broj odvaja od ostatka teksta u zadatku [String to Integer (atoi)](problem:0008#parse). U zadatku [Longest Common Prefix](problem:0014#krajnje_reci) se isto broji nad parovima koje pravi [zip](pojam:zip).

## Beskonačni iteratori

Pošto staje sam, može da ograniči niz koji nema kraj:

```rust
let squares: Vec<u32> = (1..).map(|x| x * x).take_while(|&s| s <= 30).collect();
assert_eq!(squares, [1, 4, 9, 16, 25]);
```

Sa `filter` se ovaj program nikad ne bi završio, jer bi i dalje tražio sledeći broj. (Na kraju bi prekoračio tip.)

## Srodne metode

| Metoda | Šta daje |
|---|---|
| `take(n)` | najviše n elemenata |
| `take_while(uslov)` | početak dok uslov važi |
| `skip_while(uslov)` | sve **posle** tog početka |
| `map_while(f)` | `map` koji staje kad `f` vrati `None` |

```rust
let n = [1, 3, 7, 2];
let rest: Vec<_> = n.iter().skip_while(|&&x| x < 5).collect();
assert_eq!(rest, [&7, &2]);

// Pretvaraj dok uspeva.
let digits: Vec<u32> = "12a3".chars().map_while(|c| c.to_digit(10)).collect();
assert_eq!(digits, [1, 2]);
```

`map_while` je zgodan kad se provera i pretvaranje rade u istom potezu.

## Zamka: granični element je potrošen

Da bi saznao da treba da stane, `take_while` mora da pročita element koji ne odgovara. On se time gubi ako se iterator koristi i dalje:

```rust
let mut it = [1, 2, 9, 3].into_iter();
let start: Vec<i32> = it.by_ref().take_while(|&x| x < 5).collect();

assert_eq!(start, [1, 2]);
assert_eq!(it.next(), Some(3)); // 9 je nestalo
```

Ako je i on potreban, koristi [peekable](pojam:peekable) i `next_if`, koji element pogledaju pre nego što ga uzmu:

```rust
let mut it = [1, 2, 9, 3].into_iter().peekable();
let mut start = Vec::new();
while let Some(x) = it.next_if(|&x| x < 5) {
    start.push(x);
}

assert_eq!(start, [1, 2]);
assert_eq!(it.next(), Some(9));
```

## Uslov dobija referencu

Uslov samo gleda element, pa dobija `&T`. Kod iteratora nad referencama to je `&&T`, i otuda zapis `|&&x|`. Kod parova iz `zip` je dovoljno `|(a, b)| a == b`.

## Kad je niz sortiran

Ako su svi koji ispunjavaju uslov na početku, granica može da se nađe i bez redom: `partition_point` je traži [binarnom pretragom](pojam:binarna-pretraga), u O(log n).

```rust
let n = [1, 3, 4, 7, 9];
assert_eq!(n.partition_point(|&x| x < 5), 3);
```
