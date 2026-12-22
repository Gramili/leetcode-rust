---
title: sort_by
summary: Sortira niz na mestu po poretku koji zada funkcija za dva elementa, kad redosled ne može ili ne treba da se svede na ključ.
related: sort-unstable-by-key, ordering, sortiranje, reverse, sortiranje-po-spoju, max-by-key, leksikografski-poredak
docs: slice::sort_by | https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by
docs: slice::sort_unstable_by | https://doc.rust-lang.org/std/primitive.slice.html#method.sort_unstable_by
docs: slice::sort_by_cached_key | https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by_cached_key
docs: f64::total_cmp | https://doc.rust-lang.org/std/primitive.f64.html#method.total_cmp
---
## Šta radi

`sort_by` sortira isečak na mestu. Poredak dobija kao zatvorenje koje primi dva elementa i vrati [Ordering](pojam:ordering):

- `Less`: prvi ide pre drugog;
- `Greater`: prvi ide posle drugog;
- `Equal`: svejedno je.

```rust
let mut words = vec!["lopta", "som", "jabuka", "rak"];
words.sort_by(|a, b| a.len().cmp(&b.len()));
assert_eq!(words, ["som", "rak", "lopta", "jabuka"]);
```

Argumenti su reference, jer sortiranje elemente samo gleda. Nijedan se ne kopira niti premešta dok traje poređenje. Vrednosti se dobijaju nazad u istom nizu, pa poziv ne vraća ništa.

## Koji poziv izabrati

| poziv | kada |
|---|---|
| `sort()` | prirodan redosled tipa je ono što treba |
| `sort_by_key(\|x\| ...)` | redosled određuje jedna osobina elementa |
| `sort_by_cached_key(\|x\| ...)` | isto, a osobina se skupo računa |
| `sort_by(\|a, b\| ...)` | redosled zavisi od para, ili tip nema svoj redosled |
| `sort_unstable_by(\|a, b\| ...)` | isto, a redosled jednakih nije bitan |

Opštije je bolje samo kad mora. `sort_by_key` ne može da napravi nedosledan poredak, a `sort_by` može.

## Opadajuće

Zameni mesta argumentima, i to je sve:

```rust
let mut numbers = vec![3, 9, 5];
numbers.sort_by(|a, b| b.cmp(a));
assert_eq!(numbers, [9, 5, 3]);
```

Isto daju `a.cmp(b).reverse()` i `sort_by_key(|&x| Reverse(x))`, vidi [Reverse](pojam:reverse). Ručno okretanje posle sortiranja, `reverse()`, daje drugačiji rezultat kad ima jednakih: okrene i njih.

## Više pravila zaredom

`then_with` pita drugo pravilo samo ako je prvo reklo jednako. Jedno pravilo sme da bude rastuće, a drugo opadajuće:

```rust
// (ime, poeni): više poena napred, a kod istih poena po abecedi
let mut table = vec![("Mila", 7), ("Ana", 9), ("Ivo", 7)];
table.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(b.0)));
assert_eq!(table, [("Ana", 9), ("Ivo", 7), ("Mila", 7)]);
```

Ovo je čest razlog da se umesto `sort_by_key` uzme `sort_by`. Ključ bi morao da bude par `(Reverse(poeni), ime)`, a ime kao `String` iz ključa ne može da se vrati kao referenca na element, pa bi moralo da se kopira.

## Poredak koji zavisi od para

Nekad pitanje „gde je ovaj element na pravoj“ nema očigledan odgovor, ali „ko od ova dva ide prvi“ ima. Za najveći zapis od delova, a ide pre b ako je spoj ab veći od ba:

```rust
let mut words = vec!["3", "30", "34", "9"];
words.sort_by(|a, b| format!("{b}{a}").cmp(&format!("{a}{b}")));
assert_eq!(words.concat(), "934330");
```

Vidi [Largest Number](problem:0179#tekst) i tehniku [sortiranje po spoju](pojam:sortiranje-po-spoju). Tamo se pokazuje i da iza ovog pravila ipak stoji ključ po elementu, samo dobro sakriven.

## Brojevi sa zarezom

`f64` nema `Ord`, jer `NaN` nije ni manji ni veći ni jednak ničemu. Zato `sort()` ne može ni da se prevede:

```rust,compile_fail
let mut prices = vec![2.5, 1.0];
prices.sort();
```

Umesto toga ide `total_cmp`, koji i `NaN` stavlja na određeno mesto:

```rust
let mut prices = vec![2.5, f64::NAN, 1.0];
prices.sort_by(f64::total_cmp);
assert_eq!(prices[..2], [1.0, 2.5]);
assert!(prices[2].is_nan());
```

Često se vidi `partial_cmp(...).unwrap()`. To radi dok se ne pojavi prvi `NaN`, i tada program padne.

## Poredak mora da bude dosledan

Zatvorenje mora da ispuni tri uslova:

1. `cmp(a, b)` i `cmp(b, a)` su suprotni;
2. ako je a pre b i b pre c, onda je i a pre c;
3. ako su a i b jednaki, prema svakom trećem stoje isto.

Sortiranje se na to oslanja i preskače poređenja čiji ishod već zna. Ako uslovi ne važe, dokumentacija kaže da redosled posle poziva nije određen i da poziv **sme da izazove panic**. Niz i tada sadrži iste elemente, ništa se ne gubi.

Najčešći prekršaji:

- `if a < b { Less } else { Greater }`, koje za jednake u oba smera kaže `Greater`;
- tolerancija, „jednaki su ako se razlikuju za manje od 0,1“: 1,00 i 1,08 su jednaki, 1,08 i 1,16 takođe, a 1,00 i 1,16 nisu;
- slučajan odgovor, da bi se niz „promešao“.

Siguran način je sastaviti zatvorenje od `cmp`, `total_cmp`, `then_with` i `reverse`. Takav poredak je uvek dosledan.

## Stabilnost i cena

`sort_by` je **stabilan**: jednaki elementi ostaju u prvobitnom redosledu. Zato se po dve osobine može sortirati i u dva poziva, prvo po sporednoj, pa po glavnoj:

```rust
let mut table = vec![("Mila", 7), ("Ana", 9), ("Ivo", 7)];
table.sort_by(|a, b| a.0.cmp(b.0));
table.sort_by(|a, b| b.1.cmp(&a.1));
assert_eq!(table, [("Ana", 9), ("Ivo", 7), ("Mila", 7)]);
```

Za duže nizove stabilno sortiranje zauzima pomoćni niz. `sort_unstable_by` radi u mestu, bez zauzimanja memorije, i ne čuva redosled jednakih.

Oba prave O(n log n) poređenja u najgorem slučaju. Zatvorenje se dakle zove mnogo više puta nego što ima elemenata, pa je skupo zatvorenje glavni trošak:

```rust
use std::cell::Cell;

let calls = Cell::new(0);
let mut numbers: Vec<u32> = (0..100).map(|i| i * 37 % 101).collect();
numbers.sort_by(|a, b| {
    calls.set(calls.get() + 1);
    a.cmp(b)
});
assert!(numbers.is_sorted());
assert!(calls.get() > 300); // za 100 elemenata

let made = Cell::new(0);
numbers.sort_by_cached_key(|&x| {
    made.set(made.get() + 1);
    x
});
assert_eq!(made.get(), 100); // ključ tačno jednom po elementu
```

Kad zatvorenje pravi tekst ili računa nešto dugačko, potraži ključ i uzmi `sort_by_cached_key`.

## Na šta paziti

- **Smer.** `a.cmp(b)` je rastuće, `b.cmp(a)` opadajuće. Lako se pomeša, pa neka bar jedan test proveri prvi element.
- **Tekst nije azbuka.** `cmp` nad `str` poredi bajtove. Velika slova su pre malih, a č, ć, š i ž posle z.
- **Ceo niz kad treba samo deo.** Za najveći element dovoljan je `max_by`, a za k najvećih [izbor k-tog elementa](pojam:izbor-k-tog-elementa).
