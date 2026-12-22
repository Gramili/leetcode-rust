---
title: copy_within
summary: Prepisuje deo isečka na drugo mesto u istom isečku, i kad se delovi preklapaju.
related: copy-from-slice, isecak, izmena-u-mestu, citanje-i-pisanje, split-at-mut, splice
docs: slice::copy_within | https://doc.rust-lang.org/std/primitive.slice.html#method.copy_within
---
## Šta radi

`copy_within(odakle, gde)` uzme raspon elemenata i prepiše ga tako da počinje na mestu `gde`. I izvor i odredište su u **istom** isečku.

```rust
let mut nums = [1, 2, 3, 4, 5, 6];
nums.copy_within(3..5, 0);
assert_eq!(nums, [4, 5, 3, 4, 5, 6]);
```

```niz
pre    | 1 2 3 (4) (5) 6
posle  | {4} {5} 3 4 5 6
```

Izvor ostaje kakav je bio, osim ako ga odredište ne prekrije. Dužina isečka se ne menja. Tip elementa mora da bude `Copy`.

## Zašto postoji posebna metoda

Za kopiranje između dva isečka služi [copy_from_slice](pojam:copy-from-slice). Ona traži jedan isečak za čitanje i jedan za pisanje. Nad istim nizom to prevodilac ne dozvoljava:

```rust,compile_fail
let mut nums = [1, 2, 3, 4, 5, 6];
nums[..2].copy_from_slice(&nums[3..5]); // niz je već pozajmljen za pisanje
```

Može da se zaobiđe pomoću [split_at_mut](pojam:split-at-mut), ali samo kad se delovi ne dodiruju. `copy_within` radi u jednom pozivu i bez tog ograničenja.

## Preklapanje

Kad se izvor i odredište preklope, obična petlja sleva nadesno ume da pregazi ono što tek treba da pročita:

```rust
let mut wrong = [1, 2, 3, 4, 5];
for i in 0..4 {
    wrong[i + 1] = wrong[i]; // pomeranje udesno, pogrešnim smerom
}
assert_eq!(wrong, [1, 1, 1, 1, 1]);

let mut right = [1, 2, 3, 4, 5];
right.copy_within(0..4, 1);
assert_eq!(right, [1, 1, 2, 3, 4]);
```

Rezultat je uvek kao da je izvor prvo prepisan na stranu, pa tek onda upisan. Smer se bira sam. U jeziku C isto radi funkcija `memmove`, za razliku od `memcpy`.

## Skupljanje u mestu

Najčešća primena je [čitanje i pisanje](pojam:citanje-i-pisanje): delovi koji ostaju se pomeraju ka početku, a višak se na kraju odseče.

```rust
/// Izbaci sve razmake, ali seli cele reči odjednom.
fn squeeze(text: String) -> String {
    let mut bytes = text.into_bytes();
    let (mut read, mut write) = (0, 0);
    while read < bytes.len() {
        let rest = &bytes[read..];
        let length = rest.iter().position(|&c| c == b' ').unwrap_or(rest.len());
        bytes.copy_within(read..read + length, write);
        write += length;
        read += length + 1;
    }
    bytes.truncate(write);
    String::from_utf8(bytes).unwrap()
}

assert_eq!(squeeze("a bc  def".to_string()), "abcdef");
```

U zadatku [Simplify Path](problem:0071#u_mestu) se na isti način imena foldera sele preko već potrošenog dela putanje.

## Koliko košta

O(k) za k prepisanih elemenata. Prepisuje se ceo komad odjednom, pa je za duge delove brže od petlje po jednom elementu. Za dva-tri elementa je sam poziv srazmerno skup, i petlja može da bude jednako dobra.

## Na šta paziti

- Drugi parametar je **početak** odredišta, a ne raspon.
- Ako odredište ne staje u isečak, program se prekida. Proverava se i izvor i odredište.
- Za elemente koji nisu `Copy`, kao `String`, koristi `rotate_left`, `swap` ili [splice](pojam:splice).
