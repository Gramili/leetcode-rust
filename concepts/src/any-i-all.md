---
title: any and all
summary: Da li bar jedan element ispunjava uslov, i da li ga ispunjavaju svi. Obe metode staju čim se odgovor zna.
related: take-while, enumerate, zip, windows, rposition, gruba-sila, fold, partition-point, rekurzija, position, is-some-and-i-is-none-or
docs: Iterator::any | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.any
docs: Iterator::all | https://doc.rust-lang.org/std/iter/trait.Iterator.html#method.all
---
## Šta rade

`any` pita da li **bar jedan** element ispunjava uslov, a `all` da li ga ispunjavaju **svi**. Obe vraćaju `bool`:

```rust
let nums = [3, 8, 5];

assert!(nums.iter().any(|&x| x > 7)); // 8
assert!(nums.iter().all(|&x| x > 2));
assert!(!nums.iter().all(|&x| x % 2 == 1)); // 8 je paran
```

## Staju ranije

`any` staje kod prvog elementa koji ispunjava uslov, jer je odgovor tada sigurno „da“. `all` staje kod prvog koji ga **ne** ispunjava:

```niz
any, x > 7     | 3 {8} ~5 ~1
all, x neparno | 3 (8) ~5 ~1
```

Prigušeni elementi se uopšte ne gledaju. To se vidi kad se broje pozivi:

```rust
let mut calls = 0;
let found = [3, 8, 5, 1].iter().any(|&x| {
    calls += 1;
    x > 7
});
assert!(found);
assert_eq!(calls, 2);
```

Zato se u pretragama ovim metodama pišu provere koje obično brzo propadnu.

## Prazan niz

Za prazan iterator `any` vraća `false`, a `all` vraća `true`:

```rust
let empty: [i32; 0] = [];
assert!(!empty.iter().any(|&x| x > 0));
assert!(empty.iter().all(|&x| x > 0));
```

Drugo na prvi pogled čudi. Ali „svi su veći od nule“ je netačno samo ako postoji neki koji nije, a ovde ga nema. U praksi je to baš ono što treba: prva dama na praznoj tabli nikome ne smeta, pa provera sa `all` prolazi bez posebnog slučaja.

U zadatku [Jump Game](problem:0055#gruba_sila) se sa mesta na kom je nula ne može nikud. Opseg mogućih skokova je prazan, pa `any` vraća `false`, bez posebnog uslova:

```rust
fn reaches(nums: &[i32], from: usize) -> bool {
    from + 1 >= nums.len()
        || (1..=nums[from] as usize).any(|jump| reaches(nums, from + jump))
}

assert!(reaches(&[2, 3, 1, 1, 4], 0));
assert!(!reaches(&[3, 2, 1, 0, 4], 0));
```

Ovde rani prekid znači da se [rekurzija](pojam:rekurzija) zaustavlja čim jedan put uspe.

## Jedna se pravi od druge

„Svi ispunjavaju“ je isto što i „nema nijednog koji ne ispunjava“. Zato su ova dva zapisa jednaka:

```rust
let nums = [2, 4, 7];
let all_even = nums.iter().all(|x| x % 2 == 0);
let no_odd = !nums.iter().any(|x| x % 2 != 0);
assert_eq!(all_even, no_odd);
```

Bira se onaj koji se lakše čita. Uzvik ispred dugačkog izraza se lako previdi, pa je `all` često bolji od `!any`.

## Provera svih parova

Unutar jedne provere može da stoji druga. Tako se za svaki par pita da li je u redu:

```rust
/// Dame su zadate kolonama. Da li je neki par na istoj dijagonali?
fn peaceful(queens: &[usize]) -> bool {
    (0..queens.len())
        .all(|low| (0..low).all(|top| queens[low].abs_diff(queens[top]) != low - top))
}

assert!(peaceful(&[1, 3, 0, 2]));
assert!(!peaceful(&[0, 1, 3, 2]));
```

Unutrašnja provera stane na prvom lošem paru, a za njom odmah i spoljna. Ovo koristi rešenje [Svi redosledi](problem:0051#svi_redosledi). U zadatku [N-Queens II](problem:0052#poredjenje_dama) se nova dama istim načinom poredi sa svima ranijim, uz [enumerate](pojam:enumerate) koji daje red.

## Uz windows i zip

Pitanja o susedima ili o dva niza se pišu u jednom redu:

```rust
let nums = [1, 4, 4, 9];
assert!(nums.windows(2).all(|pair| pair[0] <= pair[1])); // sortiran
assert!(nums.windows(2).any(|pair| pair[0] == pair[1])); // ima jednake susede

let (a, b) = ("kasa", "kosa");
let same = a.bytes().zip(b.bytes()).all(|(x, y)| x == y);
assert!(!same);
```

Zamka kod drugog: `zip` staje na kraju kraćeg, pa se dužine moraju uporediti posebno.

## Srodne metode

| Pitanje | Metoda |
|---|---|
| da li postoji | `any` |
| da li važi za sve | `all` |
| gde je prvi | `position` |
| koji je prvi | `find` |
| koliko ih je | `filter(...).count()` |
| da li je u nizu baš ova vrednost | `contains` |

`filter(...).count() > 0` daje isti odgovor kao `any`, ali uvek prođe ceo niz.

## Na šta paziti

- **Troše iterator.** Primaju `&mut self`, pa posle `any` iterator stoji iza mesta na kom je pretraga stala. Nad `iter()` napravljenim na licu mesta to nije važno, a nad sačuvanim jeste:

```rust
let mut items = [1, 8, 2, 9].iter();
assert!(items.any(|&x| x > 5));
assert_eq!(items.next(), Some(&2)); // nastavlja iza osmice
```

- **Referenca u uslovu.** Nad `iter()` uslov dobija `&T`, pa se piše `|&x| x > 7` ili `|x| *x > 7`. Nad `0..n` dobija sam broj.
- **Uslov koji nešto menja.** Pošto se staje ranije, ne sme se računati na to da će se izvršiti za svaki element. Za to služi obična petlja.

## Složenost

Najviše O(n) poziva uslova, a često mnogo manje. Dodatna memorija nije potrebna.
