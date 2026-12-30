---
title: resize
summary: Dovede Vec na zadatu dužinu; ako mora da poraste, nova mesta popuni istom vrednošću.
related: fill, truncate, extend, repeat, with-capacity, vec, push-i-pop, niz-razlika
docs: Vec::resize | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.resize
docs: Vec::resize_with | https://doc.rust-lang.org/std/vec/struct.Vec.html#method.resize_with
---
## Šta radi

`resize(len, value)` postavi dužinu na `len`. Ako je niz bio kraći, na kraj doda onoliko kopija vrednosti `value` koliko nedostaje. Ako je bio duži, višak odbaci, isto kao [truncate](pojam:truncate).

```rust
let mut numbers = vec![4, 7];
numbers.resize(5, 1);
assert_eq!(numbers, [4, 7, 1, 1, 1]);

numbers.resize(3, 9);
assert_eq!(numbers, [4, 7, 1]);
```

```niz
pre          | 4 7
resize(5, 1) | 4 7 {1} {1} {1}
resize(3, 9) | 4 7 1 ~1 ~1
```

Prvi argument je **nova dužina**, a ne broj mesta koja se dodaju. Kad je jednaka trenutnoj, ne dešava se ništa, i vrednost se nigde ne upiše.

## Popunjavanje do određenog mesta

Baš to što se zadaje dužina, a ne broj, čini `resize` zgodnim kad se niz gradi od delova sa istom vrednošću. Za svaki deo se kaže samo **dokle** važi:

```rust
/// Parovi (dokle, vrednost); svaki deo počinje gde se prethodni završio.
fn steps(parts: &[(usize, i32)]) -> Vec<i32> {
    let mut out = Vec::new();
    for &(until, value) in parts {
        out.resize(until, value);
    }
    out
}

assert_eq!(steps(&[(2, 5), (5, 0), (6, 8)]), [5, 5, 0, 0, 0, 8]);
assert_eq!(steps(&[(2, 5), (2, 7), (3, 1)]), [5, 5, 1]); // prazan deo
```

Drugi poziv pokazuje prazan deo: dva puta ista granica, i drugi put se ništa ne doda. Poseban uslov za to nije potreban. Tako zadatak [Range Addition](problem:0370#dogadjaji) piše vrednosti između dva događaja.

Granice pritom moraju da **rastu**. Manja granica ne preskoči deo, nego skrati niz, i ono što je već upisano nestane bez ikakve poruke.

## Srodne metode

| Treba | Uzmi |
|---|---|
| nov niz od istih vrednosti | `vec![value; len]` |
| prepisati postojeća mesta | [fill](pojam:fill) |
| dovesti niz na dužinu | `resize` |
| samo skratiti | [truncate](pojam:truncate) |
| dodati različite vrednosti | [extend](pojam:extend) |

`fill` i `resize` se dopunjuju: prvi menja ono što već postoji, drugi dodaje ono čega nema. Zato je i za pražnjenje bafera koji se ponovo koristi dovoljno `clear` pa `resize`: posle `clear` je dužina nula, pa sva mesta dobiju novu vrednost.

```rust
let mut counts = vec![3, 1, 4];
counts.clear();
counts.resize(5, 0);
assert_eq!(counts, [0; 5]);
```

Bez `clear` bi prva tri mesta zadržala stare brojeve.

## Kad vrednost ne sme da se kopira

`resize` traži da tip ume [clone](pojam:clone), jer od jedne vrednosti pravi više njih. Kad to nije moguće ili nije poželjno, `resize_with` umesto vrednosti dobija funkciju koja se zove za svako novo mesto:

```rust
let mut next = 10;
let mut ids = vec![1, 2];
ids.resize_with(5, || {
    next += 1;
    next
});
assert_eq!(ids, [1, 2, 11, 12, 13]);

let mut rows: Vec<Vec<i32>> = Vec::new();
rows.resize_with(3, Vec::new); // tri nezavisna prazna reda
rows[0].push(5);
assert_eq!(rows, [vec![5], vec![], vec![]]);
```

## Cena

Rast košta onoliko koliko se mesta doda, a skraćivanje koliko se elemenata odbaci. Ako kapacitet nije dovoljan, ceo niz se seli na veće mesto. Kad se konačna dužina zna unapred, [with_capacity](pojam:with-capacity) to sprečava:

```rust
let mut out: Vec<i32> = Vec::with_capacity(100);
let place = out.as_ptr();
for part in 1..=10 {
    out.resize(part * 10, part as i32);
}
assert_eq!(out.len(), 100);
assert_eq!(out.as_ptr(), place); // niz se nijednom nije selio
```

## Na šta paziti

- **Dužina, ne broj mesta.** Za još pet mesta piše se `v.resize(v.len() + 5, 0)`.
- **Stare vrednosti ostaju.** `resize(n, 0)` ne postavlja ceo niz na nulu, nego samo ono što je dodato.
- **Kopija deli ono što i `clone` deli.** Za `Rc` sva nova mesta pokazuju na isti sadržaj. Za `Vec` je svaka kopija nezavisna.
- **Nije isto što i `reserve`.** `reserve` samo zauzme mesto, a dužina ostaje ista, pa indeks i dalje ne sme da ga dira.
