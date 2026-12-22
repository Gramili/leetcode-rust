---
title: fold
summary: Prolazi kroz iterator i usput nosi jednu vrednost. Na kraju vraća samo nju.
related: sum-i-product, scan, kadaneov-algoritam, any-i-all, enumerate, flat-map, checked-mul
docs: Iterator::fold | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.fold
docs: Iterator::try_fold | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.try_fold
docs: Iterator::reduce | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.reduce
---
## Šta radi

`fold` prima početnu vrednost i funkciju. Funkcija dobije ono što je dosad skupljeno i sledeći element, a vrati novo skupljeno. Kad elemenata nestane, poslednja vrednost je rezultat.

```rust
let digits = [9, 4, 2];
let number = digits.iter().fold(0, |n, d| n * 10 + d);
assert_eq!(number, 942);
```

```niz
element   | 9 4 2
skupljeno | 9 94 {942}
```

To je isto što i petlja sa jednom promenljivom izvan nje:

```rust
let digits = [9, 4, 2];
let mut number = 0;
for d in digits {
    number = number * 10 + d;
}
assert_eq!(number, 942);
```

Razlika je u tome što kod `fold` ništa nije `mut`, i vidi se da petlja ne menja ništa drugo.

## Tip ne mora da bude tip elementa

Skupljena vrednost može da bude bilo šta: drugi broj, tekst, vektor, mapa.

```rust
let words = ["jedan", "dva", "tri"];
let longest = words.iter().fold(0, |top, word| top.max(word.len()));
assert_eq!(longest, 5);

let line = words.iter().fold(String::new(), |mut line, word| {
    line.push_str(&word[..1]);
    line
});
assert_eq!(line, "jdt");
```

U drugom primeru funkcija dobije tekst u vlasništvo, dopiše u njega i vrati ga. Ništa se ne kopira.

## Kad treba nositi dve stvari: par

Često jedna vrednost nije dovoljna. Tada se nosi par, i u zagradama funkcije se odmah razdvoji. Tako se piše [Kadaneov algoritam](pojam:kadaneov-algoritam) u zadatku [Maximum Subarray](problem:0053#kadane):

```rust
let nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4];
let (best, _) = nums.iter().fold((i32::MIN, 0), |(best, ending), &x| {
    let ending = ending.max(0) + x;
    (best.max(ending), ending)
});
assert_eq!(best, 6);
```

Donja crta znači da drugi broj na kraju nije potreban. Za tri i više vrednosti je obična petlja obično čitljivija.

## Gotove kraće varijante

Za najčešće slučajeve postoji posebna metoda, i ona se lakše čita:

| Umesto | Piši |
|---|---|
| `fold(0, \|a, x\| a + x)` | `sum()`, vidi [sum i product](pojam:sum-i-product) |
| `fold(1, \|a, x\| a * x)` | `product()` |
| `fold(i32::MIN, \|a, x\| a.max(x))` | `max()` |
| `fold(true, \|a, x\| a && uslov(x))` | `all(uslov)`, vidi [any i all](pojam:any-i-all) |
| `fold(0, \|a, _\| a + 1)` | `count()` |

Kod `all` razlika nije samo u izgledu: `all` staje čim zna odgovor, a `fold` uvek prođe sve.

## reduce: početak je prvi element

Kad smislene početne vrednosti nema, `reduce` uzme prvi element. Pošto iterator može da bude prazan, rezultat je `Option`:

```rust
let nums = [12, 18, 30];
let gcd = |mut a: u32, mut b: u32| {
    while b != 0 {
        (a, b) = (b, a % b);
    }
    a
};
assert_eq!(nums.into_iter().reduce(gcd), Some(6));

let empty: [u32; 0] = [];
assert_eq!(empty.into_iter().reduce(gcd), None);
```

## try_fold: može da stane ranije

`fold` ne može da se prekine. Kad funkcija vraća `Option` ili `Result`, `try_fold` staje na prvom neuspehu:

```rust
let checked = |nums: &[i32]| {
    nums.iter().try_fold(0_i32, |sum, &x| sum.checked_add(x))
};
assert_eq!(checked(&[1, 2, 3]), Some(6));
assert_eq!(checked(&[i32::MAX, 1, 2]), None);
```

## fold ili scan

[scan](pojam:scan) nosi stanje na isti način, ali daje rezultat posle **svakog** koraka, a ne samo na kraju. Ako trebaju svi [prefiksni zbirovi](pojam:prefiksni-zbirovi), to je `scan`; ako treba samo ukupan, `fold` ili `sum`.

## Na šta paziti

- **Redosled.** Prvo ide ono što je skupljeno, pa element. Obrnuto se prevede samo kad su istog tipa, a tada može da da pogrešan rezultat bez ikakve greške.
- **Tip početne vrednosti.** `fold(0, …)` uzima `i32` ako ništa drugo ne kaže šta treba. Za velike zbirove napiši `0_i64`.
- **Zaboravljen povratak.** Kad telo menja skupljenu vrednost, mora i da je vrati poslednjim redom.
- **Prazan iterator** vraća početnu vrednost. Za zbir je to 0 i ima smisla, a za najveći `i32::MIN` možda i nema.

## Složenost

O(n) poziva funkcije, bez dodatne memorije osim same vrednosti koja se nosi. Prevodilac `fold` najčešće svede na istu petlju koju bi napravio i od `for`.
