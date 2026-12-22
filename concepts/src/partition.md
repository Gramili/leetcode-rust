---
title: partition
summary: Metoda iteratora koja elemente deli u dve zbirke prema uslovu i čuva njihov redosled.
related: retain, extend, vec, drain, stabilna-podela, partition-point
docs: Iterator::partition | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.partition
docs: Iterator::filter | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.filter
---
## Šta radi

Prolazi kroz iterator i svaki element stavi u jednu od dve zbirke. U prvu idu oni za koje uslov važi, u drugu ostali:

```rust
let nums = [4, 1, 3, 5, 2, 0];
let (small, large): (Vec<i32>, Vec<i32>) = nums.into_iter().partition(|&x| x < 3);

assert_eq!(small, [1, 2, 0]);
assert_eq!(large, [4, 3, 5]);
```

```niz
ulaz | (4) [1] (3) (5) [2] [0]
prva | [1] [2] [0]
druga | (4) (3) (5)
```

Redosled u obe je isti kao u ulazu, dakle podela je [stabilna](pojam:stabilna-podela).

## Tip mora da se navede

Rezultat može da bude u `Vec`, `HashSet`, `String` i drugim zbirkama, pa kompajler ne zna šta se želi. Kaže mu se na jedan od dva načina:

```rust
use std::collections::HashSet;

// Uz promenljive.
let (even, odd): (Vec<i32>, Vec<i32>) = (1..=5).partition(|n| n % 2 == 0);
assert_eq!((even, odd), (vec![2, 4], vec![1, 3, 5]));

// Uz poziv. Drugi parametar je tip uslova, i njega kompajler zna sam.
let (vowels, rest) = "banana".chars().partition::<HashSet<_>, _>(|&c| c == 'a');
assert_eq!((vowels.len(), rest.len()), (1, 2));
```

Obe zbirke su uvek istog tipa.

## Zašto ne dva filtera

```rust
let nums = [4, 1, 3, 5];
let small: Vec<i32> = nums.iter().copied().filter(|&x| x < 3).collect();
let large: Vec<i32> = nums.iter().copied().filter(|&x| x >= 3).collect();
assert_eq!((small, large), (vec![1], vec![4, 3, 5]));
```

To su dva prolaza, i uslov se piše dvaput, jednom obrnut. Ako se kasnije promeni samo jedan, neki element završi u obe grupe ili ni u jednoj. Još važnije, kad iterator **predaje vlasništvo**, drugi prolaz ni ne postoji: elementi su već potrošeni. `partition` tada premesti svaki na pravo mesto, bez ijedne kopije.

Tako radi prvo rešenje zadatka [Partition List](problem:0086#nizovi), gde su elementi sami čvorovi liste, a oni se ne mogu kopirati.

## Spajanje nazad

Ako treba jedan niz sa prvom grupom napred, druga se doda sa [extend](pojam:extend):

```rust
let words = vec!["ana", "Beograd", "ivan", "Niš"];
let (mut sorted, rest): (Vec<_>, Vec<_>) = words
    .into_iter()
    .partition(|word| word.starts_with(char::is_uppercase));
sorted.extend(rest);
assert_eq!(sorted, ["Beograd", "Niš", "ana", "ivan"]);
```

## Uslov dobija referencu

Zatvorenje prima `&T`, jer element još nije premešten. Kad se prolazi kroz `iter()`, element je i sam referenca, pa je argument `&&T`. Otuda česti oblici `|&x|` i `|&&x|`.

## Kada nešto drugo

- **Druga grupa ne treba.** Dovoljan je `filter`, a za niz koji se menja na mestu [retain](pojam:retain).
- **Niz je već podeljen, traži se granica.** To radi [partition_point](pojam:partition-point), binarnom pretragom. Imena liče, ali ta metoda ništa ne premešta.
- **Više od dve grupe.** Običnom petljom, ili sortiranjem po ključu pa [chunk_by](pojam:chunk-by).
- **Dodatna memorija nije poželjna.** `sort_by_key` sa uslovom kao ključem daje isti redosled u istom nizu, uz nešto više koraka.
- **`Result` elementi.** `partition(Result::is_ok)` razdvoji uspehe i greške, ali i jedni i drugi ostaju umotani u `Result`.
