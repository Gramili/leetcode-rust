---
title: with_capacity
summary: Zauzmi dovoljno memorije odmah, da zbirka ne bi morala da raste usput.
related: vec, hashmap, extend
docs: Vec::with_capacity | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.with_capacity
docs: HashMap::with_capacity | https://doc.rust-lang.org/std/collections/struct.HashMap.html#method.with_capacity
---
## Problem koji rešava

Prazan `Vec` ili `HashMap` nema zauzetu memoriju. Kako se elementi dodaju, mesta ponestane, pa se zauzme veći blok i sve se premesti u njega. Za hiljadu dodavanja to se ponovi desetak puta.

Ako se unapred zna koliko će elemenata biti, sve to može da se preskoči:

```rust
let mut numbers = Vec::with_capacity(1000);
assert_eq!(numbers.len(), 0); // i dalje je prazan
assert!(numbers.capacity() >= 1000);

let before = numbers.as_ptr();
for n in 0..1000 {
    numbers.push(n);
}
assert_eq!(numbers.as_ptr(), before); // niz se nijednom nije premestio
```

## Dužina i kapacitet

To su dve različite stvari, i tu se najčešće pogreši.

```niz
len 0, capacity 4 | _ _ _ _
posle dva push | 3 8 _ _
```

`with_capacity(4)` **ne pravi** četiri elementa. `numbers[0]` bi odmah posle toga prekinuo program. Kad su potrebni stvarni elementi, recimo nule, piše se drugačije:

```rust
let zeros = vec![0; 4];
assert_eq!(zeros.len(), 4);
assert_eq!(zeros[2], 0);
```

## Kod mape

`HashMap::with_capacity(n)` obezbeđuje mesto za **bar** n elemenata. Mapa iznutra drži i prazna mesta, pa zauzme nešto više. Ušteda je ovde veća nego kod niza, jer se pri povećanju svaki element smešta na novo mesto u tabeli.

```rust
use std::collections::HashMap;

let nums = [3, 8, 11, 2, 7, 15];
let mut seen: HashMap<i32, usize> = HashMap::with_capacity(nums.len());
assert!(seen.capacity() >= 6);
for (i, &x) in nums.iter().enumerate() {
    seen.insert(x, i);
}
assert_eq!(seen[&7], 4);
```

## Kada ima smisla

- Kad je tačan ili približan broj elemenata poznat, kao dužina ulaznog niza.
- Kad se zbirka pravi često ili je velika.

`collect()` to uglavnom radi sam, jer ume da pita koliko elemenata dolazi. Zato uz `iter().map(...).collect()` ručno podešavanje nije potrebno.

## Kada može da šteti

Ako se petlja završi ranije, zauzeto je više nego što je trebalo. U [Two Sum](problem:0001#hash_jedan_prolaz) par može da bude na samom početku, a mesto za ceo niz je već zauzeto. Za najviše 10.000 brojeva je to zanemarljivo, ali kod ogromnih ulaza, gde se obično stane rano, vredi izmeriti obe verzije.

Promašena procena ne kvari rezultat. Ako elemenata bude više, zbirka će porasti kao i inače. Ovo je dakle samo ubrzanje, i nikad ne menja šta program računa.
