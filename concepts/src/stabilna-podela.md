---
title: Stable partition
serbian: Stabilna podela
summary: Podela elemenata na dve grupe prema uslovu, tako da unutar svake ostane polazni redosled.
related: holandska-zastava, sortiranje, citanje-i-pisanje, partition, dodavanje-na-kraj-liste, izmena-u-mestu, retain
---
## Šta je

Dat je uslov, na primer „manji od 3“. Elementi za koje važi treba da dođu ispred ostalih. Podela je **stabilna** ako se pri tome ne promeni redosled unutar grupa:

```niz
ulaz | (4) [1] (3) (5) [2] [0]
stabilno | [1] [2] [0] (4) (3) (5)
nije stabilno | [0] [1] [2] (5) (3) (4)
```

Treći red ima iste grupe, ali su elementi u njima ispremeštani. Da li je to bitno, zavisi od zadatka. Kad se dele goli brojevi koji će se ionako sortirati, nije. Kad redosled nešto znači, na primer vreme prijave, jeste.

## Sa dodatnom memorijom je lako

Dva niza, i svaki element ide na kraj svog:

```rust
fn stable_split(nums: &[i32], x: i32) -> Vec<i32> {
    let (mut small, mut large) = (Vec::new(), Vec::new());
    for &value in nums {
        if value < x { small.push(value) } else { large.push(value) }
    }
    small.extend(large);
    small
}

assert_eq!(stable_split(&[4, 1, 3, 5, 2, 0], 3), [1, 2, 0, 4, 3, 5]);
```

Stabilnost se vidi odmah: dva elementa iste grupe ulaze u isti niz onim redom kojim su pročitani. Standardna biblioteka za ovo ima [partition](pojam:partition).

## Zašto je u nizu bez dodatne memorije teško

Podela iz brzog sortiranja i [holandska zastava](pojam:holandska-zastava) zamenjuju udaljene elemente, pa im nije potrebna dodatna memorija. Ali zamena prebaci element preko svih između, i redosled se izgubi.

[Čitanje i pisanje](pojam:citanje-i-pisanje) je stabilno za grupu koja ostaje, ali drugu grupu pregazi. Dovoljno je kad se drugi elementi bacaju, a ovde se ne bacaju.

Stabilno u mestu može da se uradi sa podelom na pola i pomeranjem srednjeg dela. Cena je O(n log n) vremena:

```rust
/// Deli isečak i vraća koliko je elemenata u prvoj grupi.
fn split_in_place(nums: &mut [i32], x: i32) -> usize {
    if nums.len() < 2 {
        return nums.iter().filter(|&&value| value < x).count();
    }
    let middle = nums.len() / 2;
    let left = split_in_place(&mut nums[..middle], x);
    let right = split_in_place(&mut nums[middle..], x);
    // mali veliki | mali veliki: srednja dva dela zamene mesta.
    nums[left..middle + right].rotate_left(middle - left);
    left + right
}

let mut nums = [4, 1, 3, 5, 2, 0];
assert_eq!(split_in_place(&mut nums, 3), 3);
assert_eq!(nums, [1, 2, 0, 4, 3, 5]);
```

## U povezanoj listi je lako i bez memorije

Čvor se iz liste vadi i zakači na drugo mesto promenom nekoliko veza, bez pomeranja ostalih. Zato stabilna podela liste traje O(n) i ne traži dodatnu memoriju. To je suština zadatka [Partition List](problem:0086#zadatak). Dva su načina:

- **Dve liste.** Svaki čvor ide na kraj jedne od njih, a na kraju se druga zakači iza prve. Vidi [rešenje sa dve liste](problem:0086#dve_liste).
- **Izvlačenje.** Elementi prve grupe ostaju gde jesu, a vade se samo drugi. Vidi [izabrano rešenje](problem:0086#izvuci).

```niz
ulaz | (4) -> [1] -> (3) -> [2]
ostaju | [1] -> [2]
izvađeni | (4) -> (3)
spojeno | [1] -> [2] -> (4) -> (3)
```

O grupi ne mora da odlučuje vrednost. U zadatku [Odd Even Linked List](problem:0328#zadatak) odlučuje mesto: prvi, treći i peti napred, drugi i četvrti iza njih. Grupe se tada pravilno smenjuju, procesor pogađa svako grananje, i brže je [rešenje sa dve liste](problem:0328#dve_liste), a ne izvlačenje.

## Kad su elementi jedne grupe isti

Ako je druga grupa samo jedna te ista vrednost, njen redosled ne može ni da se vidi. Tada je stabilna podela laka i u nizu, u O(n) i bez dodatne memorije: prva grupa se sabije na početak, a ostatak se popuni tom vrednošću. To je zadatak [Move Zeroes](problem:0283#sabij), gde na kraj idu nule. Drugi oblik menja svaki broj sa prvom nulom ispred njega, pa [blok nula klizi udesno](problem:0283#zamena).

## Preko stabilnog sortiranja

Podela na dve grupe je sortiranje po ključu koji ima samo dve vrednosti. U Rustu je `false < true`, pa je dovoljno:

```rust
let mut words = ["kruška", "av", "jabuka", "mu", "šljiva"];
// Kratke napred, a redosled ostaje.
words.sort_by_key(|word| word.chars().count() > 2);
assert_eq!(words, ["av", "mu", "kruška", "jabuka", "šljiva"]);
```

Bitno je da je `sort_by_key` stabilan. [sort_unstable_by_key](pojam:sort-unstable-by-key) nije, i sa njim bi grupe bile dobre, a redosled proizvoljan. Na kratkim nizovima se to često ne primeti, jer i on za njih koristi postupak koji slučajno ne meša elemente.

## Zamke

- **Granični slučaj.** „Manji od x“ i „manji ili jednak x“ su različite podele. Elementi jednaki x po pravilu su mesto greške.
- **Jedna grupa prazna.** Rezultat tada mora da bude isti kao ulaz.
- **Test koji ne vidi nestabilnost.** Ako su elementi iste grupe međusobno jednaki, stabilna i nestabilna podela daju isto. U testu zato treba različitih vrednosti, ili uz vrednost i polazno mesto.
