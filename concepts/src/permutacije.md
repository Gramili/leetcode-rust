---
title: Permutations
serbian: Permutacije
summary: Svi redosledi u kojima mogu da stoje isti brojevi: koliko ih ima i kako se prolazi kroz njih.
related: fiser-jejtsovo-mesanje, leksikografski-poredak, vracanje-unazad, gruba-sila, swap-i-reverse, sortiranje, kombinacije, hipov-algoritam, faktorijel, preskakanje-duplikata, ciklicna-zamena, faktorijelni-brojni-sistem
---
## Šta je permutacija

Permutacija je jedan redosled istih elemenata. Ništa se ne dodaje i ništa ne izbacuje, samo se menja ko gde stoji. Brojevi 1, 2 i 3 imaju šest permutacija:

```niz
1. | 1 2 3
2. | 1 3 2
3. | 2 1 3
4. | 2 3 1
5. | 3 1 2
6. | 3 2 1
```

Permutacije se pojavljuju kad je redosled ono što se bira: kojim redom obići gradove, kako rasporediti ljude za sto, kojim redom obaviti poslove.

## Koliko ih ima

Na prvo mesto može da dođe bilo koji od n elemenata, na drugo bilo koji od preostalih n − 1, i tako do poslednjeg. Ukupno je to n · (n − 1) · … · 1. Taj proizvod se zove **[faktorijel](pojam:faktorijel)** i piše se n!.

| n | n! |
|---|---|
| 5 | 120 |
| 10 | 3.628.800 |
| 13 | 6.227.020.800 |
| 20 | oko 2,4 · 10¹⁸ |

Faktorijel raste brže od svakog stepena, pa i od 2ⁿ. Prolazak kroz sve permutacije je zato moguć samo za desetak elemenata. Kad zadatak dozvoljava 100 brojeva, to je znak da rešenje mora da nađe traženi redosled bez nabrajanja.

```rust
fn factorial(n: u64) -> u64 {
    (1..=n).product()
}

assert_eq!(factorial(0), 1); // prazan niz ima jedan redosled
assert_eq!(factorial(5), 120);
assert_eq!(factorial(20), 2_432_902_008_176_640_000);
```

Već 21! ne staje u `u64`.

## Kad ima jednakih elemenata

Ako zameniš mesta dvema jednakim peticama, redosled je isti. Zato se n! deli faktorijelom broja ponavljanja svake vrednosti. Za `[1, 1, 5]` je to 3! / 2! = 3:

```niz
1. | 1 1 5
2. | 1 5 1
3. | 5 1 1
```

U zadacima je to česta zamka. Postupak koji jednake elemente smatra različitim daje tačne redoslede, ali neke od njih više puta.

Kako se ponavljanja izbegavaju, pokazuje zadatak [Permutations II](problem:0047).

## Kako se prolazi kroz sve

**Zamenama i vraćanjem unazad.** Na prvo mesto se redom stavlja svaki element, pa se isto uradi sa ostatkom. Posle svakog izbora se zamena poništi. To je [vraćanje unazad](pojam:vracanje-unazad).

```rust
fn visit(items: &mut [i32], from: usize, out: &mut Vec<Vec<i32>>) {
    if from == items.len() {
        out.push(items.to_vec());
        return;
    }
    for i in from..items.len() {
        items.swap(from, i);
        visit(items, from + 1, out);
        items.swap(from, i); // vrati kako je bilo
    }
}

let mut all = Vec::new();
visit(&mut [1, 2, 3], 0, &mut all);
assert_eq!(all.len(), 6);
// Redosledi ne stižu po veličini: 3 2 1 je ispred 3 1 2.
assert_eq!(all[4], [3, 2, 1]);
assert_eq!(all[5], [3, 1, 2]);
```

**Od svakog na sledeći.** Krene se od sortiranog niza i stalno traži sledeći redosled po [rečničkom poretku](pojam:leksikografski-poredak). Ne treba ni rekurzija ni pamćenje, a jednaki elementi ne prave duplikate:

```rust
fn next(nums: &mut [i32]) -> bool {
    let Some(i) = nums.windows(2).rposition(|p| p[0] < p[1]) else {
        return false; // to je bio poslednji redosled
    };
    let j = nums.iter().rposition(|&x| x > nums[i]).unwrap();
    nums.swap(i, j);
    nums[i + 1..].reverse();
    true
}

let mut nums = [1, 1, 5];
let mut all = vec![nums];
while next(&mut nums) {
    all.push(nums);
}
assert_eq!(all, [[1, 1, 5], [1, 5, 1], [5, 1, 1]]);
```

Zašto taj korak radi, objašnjeno je u zadatku [Next Permutation](problem:0031#obrtanje).

**Jednom zamenom po redosledu.** [Hipov algoritam](pojam:hipov-algoritam) ništa ne vraća unazad. Svih pet načina je upoređeno u zadatku [Permutations](problem:0046#poredjenje).

## Permutacija kao spisak mesta

Ponekad se ne premeštaju sami elementi, nego brojevi njihovih mesta. Niz `[2, 0, 1]` tada znači: prvo uzmi element sa mesta 2, pa sa mesta 0, pa sa mesta 1. Tako se isti redosled može primeniti na više nizova.

```rust
let order = [2, 0, 1];
let names = ["Ana", "Iva", "Vuk"];
let sorted: Vec<&str> = order.iter().map(|&i| names[i]).collect();
assert_eq!(sorted, ["Vuk", "Ana", "Iva"]);
```

## Permutacija, kombinacija, podskup

- **Permutacija**: uzimaju se svi elementi, a bitan je redosled. Ima ih n!.
- **Kombinacija**: bira se k elemenata, a redosled nije bitan.
- **Podskup**: svaki element se ili uzme ili ne. Ima ih 2ⁿ.

Ako u zadatku `[1, 2]` i `[2, 1]` znače isto, ne radi se o permutacijama. Nabrajanje permutacija bi tada svaki odgovor dalo mnogo puta.

## Kada nabrajanje nije potrebno

- **Traži se najbolji redosled.** Često postoji pravilo za [sortiranje](pojam:sortiranje) koje ga odmah daje.
- **Pita se da li je jedan niz permutacija drugog.** Dovoljno je [prebrojati](pojam:prebrojavanje) vrednosti, ili sortirati oba.
- **Traži se sledeći redosled.** Menja se samo kraj niza, u O(n).
