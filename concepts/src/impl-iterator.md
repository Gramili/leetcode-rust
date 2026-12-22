---
title: impl Iterator
summary: Sopstveni tip postaje iterator čim dobije next koji vraća Option. Petlja for i svi gotovi adapteri dolaze uz to.
related: peekable, chain, fold, flat-map, enum, option-box, take, operator-upitnik, impl-i-metode, impl-fn, scan, zivotni-vek
docs: Iterator | https://doc.rust-lang.org/std/iter/trait.Iterator.html
docs: std::iter, kako se piše sopstveni | https://doc.rust-lang.org/std/iter/index.html#implementing-iterator
docs: IntoIterator | https://doc.rust-lang.org/std/iter/trait.IntoIterator.html
---
## Čemu služi

Iterator je dogovor između onoga ko daje vrednosti i onoga ko ih troši. Dogovor ima jednu obaveznu funkciju: `next`, koja vraća `Some(vrednost)` dok ih ima, i `None` kad ih više nema. Ko je napiše za svoj tip, dobija petlju `for` i sve adaptere standardne biblioteke.

Najkorisniji je kad vrednosti **ne postoje kao gotov niz**: stablo koje se obilazi, strane koje stižu sa servera, brojevi koji se računaju. Potrošač uzme koliko mu treba, a posao za ostatak se nikad ne uradi.

## Kako se piše

Treba struktura koja pamti dokle se stiglo, i `impl` blok:

```rust
/// Brojevi koji se dobijaju deljenjem sa 2, sve do jedinice.
struct Halves {
    current: u32,
}

impl Iterator for Halves {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.current == 0 {
            return None;
        }
        let value = self.current;
        self.current /= 2;
        Some(value)
    }
}

let mut halves = Halves { current: 20 };
assert_eq!(halves.next(), Some(20));
assert_eq!(halves.next(), Some(10));

// Ostatak: for, collect, sum... nastavljaju odatle gde je next stao.
assert_eq!(halves.collect::<Vec<_>>(), [5, 2, 1]);

let sum: u32 = Halves { current: 20 }.filter(|x| x % 2 == 0).sum();
assert_eq!(sum, 32); // 20 + 10 + 2
```

`type Item` kaže šta izlazi. `next` uzima `&mut self`, jer svaki poziv pomera stanje.

## Stanje je ono što obično pamti petlja

Najčešći put do sopstvenog iteratora je već napisana petlja koja treba da stane na pola. Sve promenljive koje žive kroz krugove postaju polja, a ono što petlja ispiše postaje povratna vrednost.

Tako je u zadatku [173](problem:0173#stek) nastao iterator nad stablom. Obilazak iz zadatka [94](problem:0094#stek) drži stek u lokalnoj promenljivoj. Kad stek postane polje, `next` odradi jedan krug i vrati se, a obilazak čeka sledeći poziv. Sam tekst zadatka pita baš to: šta iterator mora da zapamti između dva poziva.

Isto važi i za dve petlje jednu u drugoj: u zadatku [251](problem:0251#dva_indeksa) njihova dva brojača, red i mesto, postaju dva polja.

## Lenjost

Adapteri kao `map` i `filter` ne rade ništa dok ih neko ne povuče. Zato i iterator bez kraja ima smisla:

```rust
struct Squares(u64);

impl Iterator for Squares {
    type Item = u64;

    fn next(&mut self) -> Option<u64> {
        self.0 += 1;
        Some(self.0 * self.0) // nikad None
    }
}

let first: Vec<u64> = Squares(0).filter(|x| x % 2 == 1).take(4).collect();
assert_eq!(first, [1, 9, 25, 49]);
```

Bez `take` bi se `collect` vrteo dok ne ponestane memorije.

## Upitnik u next

`next` vraća `Option`, pa [operator ?](pojam:operator-upitnik) radi: ako unutrašnji izvor nema više, nema ni ovaj.

```rust
/// Daje parove iz bilo kog iteratora brojeva; neparan ostatak se odbacuje.
struct Pairs<I>(I);

impl<I: Iterator<Item = i32>> Iterator for Pairs<I> {
    type Item = (i32, i32);

    fn next(&mut self) -> Option<(i32, i32)> {
        Some((self.0.next()?, self.0.next()?))
    }
}

let pairs: Vec<_> = Pairs([1, 2, 3, 4, 5].into_iter()).collect();
assert_eq!(pairs, [(1, 2), (3, 4)]);
```

## for, iter i into_iter

`for x in value` traži da `value` bude `IntoIterator`. Svaki iterator to već jeste, pa radi bez dodatnog koda. Petlja ga pri tom **potroši**. Kad treba uzeti nekoliko vrednosti, a iterator zadržati, pomaže `by_ref`:

```rust
let mut numbers = 1..=6;
let first: Vec<i32> = numbers.by_ref().take(2).collect();
let rest: Vec<i32> = numbers.collect();
assert_eq!((first, rest), (vec![1, 2], vec![3, 4, 5, 6]));
```

Za tip koji *sadrži* vrednosti (sopstvena lista, tabela) iterator nije sama struktura, nego poseban tip koji vraća metoda `iter`. Ako on drži reference na strukturu, potreban mu je [životni vek](pojam:zivotni-vek).

## Kada nije potreban

- **Postoji gotov način.** `std::iter::from_fn` pravi iterator od zatvorene funkcije, a `successors` od pravila „sledeći iz prethodnog“. Prvi primer odozgo staje u jedan red:

```rust
let halves = std::iter::successors(Some(20), |x| (*x > 1).then_some(x / 2));
assert_eq!(halves.collect::<Vec<u32>>(), [20, 10, 5, 2, 1]);
```

- **Vraća se samo rezultat adaptera.** Funkcija čiji je povratni tip `impl Iterator<Item = i32>` ne traži nikakvu novu strukturu.
- **Vrednosti su ionako sve u nizu.** Tada je `Vec` prostiji, i sme da se čita više puta.

## Zamke

- **Posle None.** Dogovor ne obećava da će i sledeći poziv vratiti `None`. Kome to treba, zove `fuse()`. U sopstvenom tipu je najbolje da prazno stanje ostane prazno, kao stek u zadatku 173.
- **Dva next u istom tipu.** LeetCode traži `next` koji vraća goli broj, a `Iterator` isti naziv sa `Option`. Oba mogu da postoje, ali `x.next()` tada zove onaj iz samog tipa, pa se drugi zove punim imenom, `Iterator::next(&mut x)`. U svom programu to ne pravi: dovoljan je onaj iz `Iterator`.
- **has_next ne postoji.** U Javi je to posebna funkcija, a ovde je odgovor već u `Option`. Kad vrednost treba pogledati bez trošenja, služi [peekable](pojam:peekable).
- **Posao koji zavisi od kraja.** Potrošač sme da odustane kad god hoće. Ako iterator mora nešto da vrati u prvobitno stanje, to radi [Drop](pojam:drop), a ne poslednji `next`.

## Cena

Struktura sa `next` se prevodi u isti oblik kao ručna petlja: poziv je običan, poznat pri prevođenju, i obično se ugradi na mesto poziva. Posrednik se plaća tek sa `Box<dyn Iterator>`. Prava cena je ono što `next` radi i ono što struktura pamti.
