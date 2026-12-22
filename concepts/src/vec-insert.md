---
title: Vec::insert
summary: Ubacuje element na zadato mesto u Vec i pomera sve iza njega za jedno udesno.
related: vec, push-i-pop, swap-remove, with-capacity, partition-point, isecak, vec-remove, splice
docs: Vec::insert | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.insert
docs: Vec::remove | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.remove
docs: Vec::extend_from_slice | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.extend_from_slice
docs: Vec::splice | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.splice
---
## Šta radi

`insert(at, x)` stavlja x na mesto `at`. Element koji je tu stajao i svi iza njega pomere se za jedno udesno.

```rust
let mut nums = vec![3, 1, 4];
nums.insert(1, 9);
assert_eq!(nums, [3, 9, 1, 4]);
```

```niz
pre    | 3 1 4
posle  | 3 {9} (1) (4)
```

Prvo ide mesto, pa vrednost. Kad su oba cela broja, lako se zamene, a prevodilac to ne može uvek da primeti.

## Koja mesta su dozvoljena

Od 0 do dužine, **zaključno**. Mesto jednako dužini znači dodavanje na kraj, isto kao [push](pojam:push-i-pop):

```rust
let mut nums = vec![3, 1];
nums.insert(2, 7); // dužina je 2, pa je ovo kraj
nums.insert(0, 5); // početak
assert_eq!(nums, [5, 3, 1, 7]);
```

Dalje od kraja program staje sa porukom, a ne popunjava prazninu:

```rust,should_panic
let mut nums = vec![3, 1];
nums.insert(5, 7);
```

U nizu od n elemenata ima dakle n + 1 mesto za nov. To je cela ideja prvog rešenja zadatka [Permutations](problem:0046#umetanje): od svakog kraćeg redosleda, umetanjem istog broja na sva mesta, nastane n + 1 duži.

## Koliko košta

Svi iza mesta moraju da se pomere, pa je cena O(n − at). Na kraju je skoro besplatno, a na početku najskuplje.

Česta greška je umetanje na početak u petlji:

```rust
// Sporo: svako umetanje pomera sve dotadašnje, ukupno O(n²).
let mut slow = Vec::new();
for x in 0..5 {
    slow.insert(0, x);
}

// Brzo: dodaj na kraj, pa obrni jednom. Ukupno O(n).
let mut fast: Vec<i32> = (0..5).collect();
fast.reverse();

assert_eq!(slow, [4, 3, 2, 1, 0]);
assert_eq!(slow, fast);
```

Za mali niz je pomeranje ipak vrlo brzo, jer se memorija prepisuje odjednom, a ne element po element.

## Kad nema mesta

Ako je `Vec` popunjen do kapaciteta, `insert` prvo traži veći komad memorije i sve preseli. To se lako previdi posle `clone`, jer kopija dobija prostor samo za postojeće elemente. Kad se zna da sledi umetanje, prostor se uzme unapred:

```rust
let order = [3, 1];

let mut next = Vec::with_capacity(order.len() + 1);
next.extend_from_slice(&order); // prepiše sve odjednom
next.insert(1, 2); // prostor već postoji

assert_eq!(next, [3, 2, 1]);
assert!(next.capacity() >= 3);
```

## Umetanje u sortiran niz

Mesto se nađe [binarnom pretragom](pojam:partition-point), a `insert` sačuva poredak:

```rust
fn insert_sorted(sorted: &mut Vec<i32>, x: i32) {
    let at = sorted.partition_point(|&y| y < x);
    sorted.insert(at, x);
}

let mut nums = vec![1, 4, 9];
insert_sorted(&mut nums, 5);
insert_sorted(&mut nums, 0);
assert_eq!(nums, [0, 1, 4, 5, 9]);
```

Traženje je O(log n), ali je umetanje i dalje O(n). Za mnogo umetanja je bolje sve dodati na kraj pa jednom sortirati, ili uzeti `BTreeSet`.

## Srodne metode

- [remove(at)](pojam:vec-remove) radi obrnuto: vadi element i pomera ostale ulevo, takođe O(n).
- [swap_remove](pojam:swap-remove) vadi u O(1), ali kvari redosled.
- [splice](pojam:splice) umeće više elemenata odjednom, sa samo jednim pomeranjem:

```rust
let mut nums = vec![1, 5];
nums.splice(1..1, [2, 3, 4]); // prazan opseg: ništa se ne briše
assert_eq!(nums, [1, 2, 3, 4, 5]);

assert_eq!(nums.remove(0), 1);
assert_eq!(nums, [2, 3, 4, 5]);
```

## Zamke

- **Umetanje tokom obilaska.** Dok traje `for x in &nums`, prevodilac ne dozvoljava `nums.insert(..)`. I kad se ide po brojevima mesta, treba računati da se sve iza umetnutog pomerilo.
- **Ne postoji na isečku.** Isečak ima stalnu dužinu. Za umetanje je potreban ceo `Vec`.
- **Ista reč, drugo značenje.** Kod `HashMap` i `HashSet` metoda `insert` nema mesto i ne pomera ništa. Ona kaže i da li je ključ već postojao.
