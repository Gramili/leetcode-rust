---
title: swap_remove
summary: Uklanja element na datom mestu u O(1), tako što na njegovo mesto stavi poslednji.
related: vec, retain, citanje-i-pisanje, izmena-u-mestu, push-i-pop, vec-insert, vec-remove, fiser-jejtsovo-mesanje
docs: Vec::swap_remove | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.swap_remove
docs: Vec::remove | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.remove
---
## Šta radi

`nums.swap_remove(i)` uklanja element na mestu `i` i vraća ga. Na oslobođeno mesto dolazi **poslednji** element, a niz se skrati za jedan.

```niz
pre                  | 10 (20) 30 40 [50]
posle swap_remove(1) | 10 {50} 30 40
```

```rust
let mut nums = vec![10, 20, 30, 40, 50];
let gone = nums.swap_remove(1);

assert_eq!(gone, 20);
assert_eq!(nums, [10, 50, 30, 40]);
```

Ako se uklanja baš poslednji, nema ko da dođe na njegovo mesto, i ponaša se kao `pop`:

```rust
let mut nums = vec![10, 20];
assert_eq!(nums.swap_remove(1), 20);
assert_eq!(nums, [10]);
```

## Razlika prema remove

| | `remove(i)` | `swap_remove(i)` |
|---|---|---|
| Redosled ostalih | ostaje | menja se |
| Vreme | O(n), pomera sve iza mesta i | O(1) |
| Šta vraća | uklonjen element | uklonjen element |

```rust
let mut a = vec![1, 2, 3, 4];
let mut b = a.clone();
a.remove(0);
b.swap_remove(0);

assert_eq!(a, [2, 3, 4]);
assert_eq!(b, [4, 2, 3]);
```

Obe metode prekidaju program ako mesto ne postoji. Za razliku od `pop`, ne vraćaju `Option`.

## Uklanjanje više elemenata u petlji

Posle poziva na mestu `i` stoji element koji je stigao sa kraja i koji još niko nije pogledao. Zato se `i` uvećava samo kad element ostaje:

```rust
let mut nums = vec![7, 1, 2, 7, 7];
let mut i = 0;
while i < nums.len() {
    if nums[i] == 7 {
        nums.swap_remove(i); // i ostaje isto
    } else {
        i += 1;
    }
}
assert_eq!(nums, [2, 1]);
```

U primeru se na prvo mesto redom dovuku dve sedmice sa kraja, i obe odmah odu. Da se `i` uvek uvećavalo, jedna bi ostala. Koraci su prikazani u zadatku [27. Remove Element](problem:0027#zamena_sa_poslednjim).

Za uklanjanje mnogo elemenata po uslovu obično je bolji [retain](pojam:retain). Takođe je O(n), čuva redosled, i nema indeksa sa kojim može da se pogreši. Malo premeštanja ne znači uvek i manje vremena, što se vidi i u merenju tog zadatka.

## Gde je pravi izbor

- **Skup elemenata bez redosleda**, iz kog se jedan po jedan uklanja sa poznatog mesta. Na primer spisak aktivnih zadataka, neprijatelja u igri ili slobodnih mesta.
- **Nasumično izvlačenje.** Izabere se nasumično mesto i element se izvuče u O(1).
- **Veliki elementi**, kod kojih je premeštanje skupo.

Česta kombinacija je `Vec` uz mapu koja pamti na kom je mestu koji element. Tada su i dodavanje i uklanjanje i nasumičan izbor u O(1). Posle `swap_remove` samo treba ispraviti mesto elementa koji je premešten:

```rust
use std::collections::HashMap;

let mut items = vec!["a", "b", "c", "d"];
let mut place: HashMap<_, _> = items.iter().enumerate().map(|(i, &x)| (x, i)).collect();

// Ukloni "b", ma gde bio.
let i = place.remove("b").unwrap();
items.swap_remove(i);
if let Some(&moved) = items.get(i) {
    place.insert(moved, i); // "d" je sada na mestu 1
}

assert_eq!(items, ["a", "d", "c"]);
assert_eq!(place["d"], 1);
```

Uslov `if let` pokriva slučaj kad je uklonjen poslednji element, pa na mestu `i` nema nikoga. Ceo skup napravljen ovako, sa dokazom da je izbor ravnomeran, je u zadatku [Insert Delete GetRandom O(1)](problem:0380#niz_i_mapa).

## Kada ne koristiti

- Kad je niz sortiran. Poslednji je najveći, pa bi sortiranost bila izgubljena već posle prvog uklanjanja.
- Kad neko drugi pamti indekse elemenata. Indeks poslednjeg se menja, a to niko ne javlja.

Kad redosled mora da ostane isti, služi [Vec::remove](pojam:vec-remove).
