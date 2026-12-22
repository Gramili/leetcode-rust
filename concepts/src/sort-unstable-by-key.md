---
title: sort_unstable_by_key
summary: Sortira niz u mestu po vrednosti koju izračuna zadata funkcija, bez čuvanja redosleda jednakih.
related: sortiranje, ordering, enumerate, reverse, max-by-key
docs: slice::sort_unstable_by_key | https://doc.rust-lang.org/std/primitive.slice.html#method.sort_unstable_by_key
---
## Kako se čita naziv

Naziv je dugačak, ali svaki deo nešto znači:

- `sort`: uredi niz rastuće, u mestu;
- `unstable`: jednaki elementi smeju da zamene mesta;
- `by_key`: ne poredi same elemente, nego **ključ** koji funkcija izračuna za svaki.

```rust
let mut words = vec!["jabuka", "rak", "lopta"];
words.sort_unstable_by_key(|w| w.len());
assert_eq!(words, ["rak", "lopta", "jabuka"]);
```

## Sortiranje indeksa

Najkorisnija primena u zadacima: sortiraju se indeksi, po brojevima na koje pokazuju. Vrednosti ostaju na mestu, pa se originalni položaj ne gubi.

```niz
nums | 3:0 8:1 11:2 2:3 7:4 15:5
order | [3] [0] [4] [1] [2] [5]
```

```rust
let nums = [3, 8, 11, 2, 7, 15];
let mut order: Vec<usize> = (0..nums.len()).collect();
order.sort_unstable_by_key(|&i| nums[i]);

assert_eq!(order, [3, 0, 4, 1, 2, 5]);
```

Parametar je `|&i|`, jer funkcija dobija referencu na element niza `order`, a nama treba sam broj. Vidi [Two Sum](problem:0001#dva_pokazivaca).

## Stabilno i nestabilno

Stabilno sortiranje čuva redosled elemenata sa istim ključem. To je bitno kad se elementi sa istim ključem po nečemu drugom razlikuju:

```rust
let mut people = vec![("Ana", 30), ("Vuk", 25), ("Iva", 30)];
people.sort_by_key(|&(_, age)| age);

// Ana je bila pre Ive i sigurno ostaje pre nje.
assert_eq!(people, [("Vuk", 25), ("Ana", 30), ("Iva", 30)]);
```

Sa `sort_unstable_by_key` Iva bi smela da bude i pre Ane. Ako je to prihvatljivo, nestabilna verzija je bolji izbor: ne zauzima dodatnu memoriju i obično je brža.

## Cela porodica

| Metoda | Po čemu poredi |
|---|---|
| `sort()` | Po samim elementima |
| `sort_by(\|a, b\| ...)` | Po funkciji koja vraća `Ordering` |
| `sort_by_key(\|x\| ...)` | Po izračunatom ključu |
| `sort_by_cached_key(\|x\| ...)` | Isto, ali se ključ svakog elementa računa samo jednom |

Prve tri postoje i u varijanti `sort_unstable...`. Svaka je O(n log n) u najgorem slučaju.

## Na šta paziti

**Ključ se računa mnogo puta.** Funkcija se poziva pri svakom poređenju, a ne jednom po elementu. Ako je skupa, recimo ako pravi nov `String`, koristi `sort_by_cached_key`.

**Opadajući redosled.** Ključ se umota u [Reverse](pojam:reverse):

```rust
use std::cmp::Reverse;

let mut numbers = vec![3, 8, 2];
numbers.sort_unstable_by_key(|&n| Reverse(n));
assert_eq!(numbers, [8, 3, 2]);
```

**Više ključeva.** Ključ može da bude torka, i tada se porede redom. Tako se ujedno dobija potpuno određen redosled i bez stabilnosti:

```rust
let mut people = vec![("Iva", 30), ("Vuk", 25), ("Ana", 30)];
people.sort_unstable_by_key(|&(name, age)| (age, name));
assert_eq!(people, [("Vuk", 25), ("Ana", 30), ("Iva", 30)]);
```
