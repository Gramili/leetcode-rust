---
title: splice
summary: Zamenjuje deo niza drugim elementima, čak i kad ih nije isti broj. Ostatak se pomeri samo jednom.
related: vec, vec-insert, partition-point, izmena-u-mestu, swap-remove, retain, intervali, drain
docs: Vec::splice | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.splice
docs: Vec::drain | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.drain
docs: String::replace_range | https://doc.rust-lang.org/std/string/struct.String.html#method.replace_range
---
## Šta radi

`splice(opseg, novi)` izbaci elemente iz opsega i na isto mesto stavi nove. Broj starih i novih ne mora da bude jednak:

```rust
let mut nums = vec![1, 2, 3, 4, 5];
nums.splice(1..4, [9]);
assert_eq!(nums, [1, 9, 5]);
```

```niz
pre   | 1 (2) (3) (4) 5
posle | 1 {9} 5
```

Novi elementi mogu da budu niz, `Vec` ili bilo koji iterator.

## Tri operacije u jednoj

Zavisno od toga šta je prazno, ista metoda umeće, briše ili zamenjuje:

```rust
let mut nums = vec![1, 2, 3];

nums.splice(1..1, [7, 8]); // prazan opseg: samo umetanje
assert_eq!(nums, [1, 7, 8, 2, 3]);

nums.splice(0..2, []); // bez novih: samo brisanje
assert_eq!(nums, [8, 2, 3]);

nums.splice(1.., [5, 6, 7]); // do kraja: zamena repa
assert_eq!(nums, [8, 5, 6, 7]);
```

Zato kod koji koristi `splice` često nema posebne slučajeve. U zadatku [Insert Interval](problem:0057#dve_pretrage) nov interval nekad zamenjuje nekoliko starih, a nekad nijedan. Oba puta je to isti red:

```rust
let mut list = vec![(1, 2), (3, 5), (6, 7), (12, 16)];

list.splice(1..3, [(3, 8)]); // dva postaju jedan
assert_eq!(list, [(1, 2), (3, 8), (12, 16)]);

list.splice(2..2, [(9, 10)]); // ništa se ne izbacuje
assert_eq!(list, [(1, 2), (3, 8), (9, 10), (12, 16)]);
```

## Šta vraća

Vraća iterator kroz **izbačene** elemente. Ako trebaju, mogu da se sakupe:

```rust
let mut nums = vec![1, 2, 3, 4];
let removed: Vec<i32> = nums.splice(1..3, [0]).collect();
assert_eq!(removed, [2, 3]);
assert_eq!(nums, [1, 0, 4]);
```

Zamena se završi tek kad taj iterator nestane. Ako se rezultat odmah odbaci, kao u prvim primerima, to je na kraju istog reda. Ako ga sačuvaš u promenljivoj, niz je do tada pozajmljen i ne može da se koristi:

```rust,compile_fail
let mut nums = vec![1, 2, 3];
let removed = nums.splice(0..1, [9]);
println!("{nums:?}"); // greška: removed još drži niz
drop(removed);
```

## Koliko košta

Elementi posle opsega moraju da se pomere, osim ako je novih tačno onoliko koliko i starih. To je O(n) u najgorem slučaju, ali se pomeraju **jednom**, bez obzira na broj umetnutih.

Petlja sa [insert](pojam:vec-insert) bi ih pomerala za svaki element posebno. Umetanje k elemenata je tada O(k · n), a ovako O(k + n).

| | Pomera ostatak |
|---|---|
| k puta `insert` ili `remove` | k puta |
| jedan `splice` | najviše jednom |

To važi kad metoda unapred zna koliko novih ima, kao kod niza i vektora. Kod iteratora koji ne zna svoju dužinu, kao posle `filter`, deo novih se možda prvo sakupi sa strane.

## Srodne metode

- `drain(opseg)` samo izbacuje. Jasnije je kad nema šta da se umetne.
- `extend` dodaje na kraj.
- `truncate(n)` odseca sve posle prvih n.
- `copy_from_slice` prepisuje preko postojećih, kad je broj isti. Radi i na isečku, koji ne može da menja dužinu.
- Za tekst postoji `replace_range`, sa istom idejom. Granice su u bajtovima:

```rust
let mut text = String::from("dobar dan");
text.replace_range(6.., "veče");
assert_eq!(text, "dobar veče");
```

## Na šta paziti

- **Opseg van niza** prekida program, isto kao kod isečka. Opseg `n..n` je dozvoljen i znači kraj.
- **Početak veći od kraja** takođe prekida program. Kad granice dolaze iz dve pretrage, vredi proveriti da prva ne može da bude veća.
- **Postoji samo na `Vec`.** Isečak ima stalnu dužinu.
