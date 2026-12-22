---
title: retain
summary: Metoda koja u nizu ostavlja samo elemente koji ispunjavaju uslov, u jednom prolazu i bez novog niza.
related: citanje-i-pisanje, dedup, swap-remove, vec, hashmap, hashset, vec-remove, drain, partition, kruzni-raspored
docs: Vec::retain | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.retain
docs: Vec::retain_mut | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.retain_mut
docs: HashMap::retain | https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.retain
---
## Šta radi

`retain` dobija funkciju koja za svaki element kaže da li **ostaje**. Ostali se uklone, a niz se skrati.

```rust
let mut nums = vec![3, 2, 2, 3, 5];
nums.retain(|&x| x != 3);
assert_eq!(nums, [2, 2, 5]);
```

Redosled se ne menja. Metoda ne vraća ništa; rezultat je u samom nizu.

## Uslov kaže šta ostaje

To je najčešća greška. Ko razmišlja „ukloni trojke“, napiše `x == 3` i ostane samo sa trojkama. Pomaže da se ime pročita doslovno: *retain* znači *zadrži*.

```rust
let mut nums = vec![3, 2, 2, 3, 5];
nums.retain(|&x| x == 3); // zadržava trojke
assert_eq!(nums, [3, 3]);
```

## Zašto ne petlja sa remove

Uklanjanje u petlji pomera ceo ostatak niza za svaki uklonjen element, pa je O(n²). `retain` svaki element premesti najviše jednom, dakle O(n), bez dodatnog niza.

Unutra je [čitanje i pisanje](pojam:citanje-i-pisanje). Razlika se vidi u zadatku [27. Remove Element](problem:0027#poredjenje), gde prvo rešenje koristi `remove` u petlji, a četvrto isti postupak kao `retain`. Ceo zadatak bi u stvarnom programu bio:

```rust
fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {
    nums.retain(|&x| x != val);
    nums.len() as i32
}

let mut nums = vec![0, 1, 2, 2, 3, 0, 4, 2];
assert_eq!(remove_element(&mut nums, 2), 5);
```

Petlja `for` uz uklanjanje se ne bi ni prevela, jer je niz pozajmljen dok se kroz njega prolazi:

```rust,compile_fail
let mut nums = vec![3, 2, 3];
for (i, x) in nums.iter().enumerate() {
    if *x == 3 {
        nums.remove(i);
    }
}
```

## Zašto `|&x|`

Funkcija dobija **referencu** na element, `&T`. Šablon `&x` je raspakuje, pa je `x` običan broj. Za tipove koji se ne kopiraju ostavlja se referenca:

```rust
let mut words = vec![String::from("rosa"), String::new(), String::from("kos")];
words.retain(|word| !word.is_empty());
assert_eq!(words, ["rosa", "kos"]);
```

## Uslov koji pamti

Funkcija sme da menja promenljive oko sebe, a elementi se obilaze tačno jednom, od početka. Zato uslov može da zavisi od onoga što je već viđeno:

```rust
// Ostavi svaki drugi element.
let mut nums = vec![10, 20, 30, 40, 50];
let mut index = 0;
nums.retain(|_| {
    index += 1;
    index % 2 == 1
});
assert_eq!(nums, [10, 30, 50]);
```

Ako uz to treba menjati i sam element, postoji `retain_mut`, koja daje `&mut T`:

```rust
// Svakome skini jedan, a ko padne na nulu ispada.
let mut left = vec![1, 3, 2, 1];
left.retain_mut(|x| {
    *x -= 1;
    *x > 0
});
assert_eq!(left, [2, 1]);
```

## Na drugim zbirkama

Istu metodu imaju `String`, `VecDeque`, `HashMap`, `HashSet` i druge. Kod mape funkcija dobija ključ i promenljivu vrednost:

```rust
use std::collections::HashMap;

let mut counts = HashMap::from([("kosa", 3), ("rosa", 1), ("bosa", 2)]);
counts.retain(|_, count| *count > 1);
assert_eq!(counts.len(), 2);

let mut text = String::from("a-b-c");
text.retain(|c| c != '-');
assert_eq!(text, "abc");
```

## retain ili filter

| | `retain` | `filter` |
|---|---|---|
| Radi nad | samim nizom | iteratorom |
| Stari niz | menja se | ostaje |
| Nova memorija | ne | da, ako se sakuplja u `Vec` |
| Može da se nastavi lanac | ne | da |

Ako polazni niz više ne treba, `retain` je jednostavniji. Ako se posle uklanjanja odmah radi još nešto, `filter` u lancu iteratora ne mora ni da napravi niz.

## Ograničenja

- Ne vraća uklonjene elemente. Ako trebaju, koristi se [partition](pojam:partition), koja deli na dva niza, ili `extract_if`, ako je dostupna u tvom izdanju Rusta.
- Pregleda ceo niz, i kad se zna da je za uklanjanje samo jedan element. Za jedno poznato mesto služe `remove` i [swap_remove](pojam:swap-remove).
- Za isečak `&mut [T]` ne postoji, jer isečak ne može da promeni dužinu.
