---
title: Diagonal traversal
serbian: Obilazak po dijagonalama
summary: Polja jedne dijagonale imaju isti zbir ili istu razliku reda i kolone, pa se početak i kraj svake znaju bez hodanja.
related: matrica, obilazak-po-spirali, simulacija, direktno-adresiranje, parnost, dinamicko-programiranje, rastojanje-izmene, rev, transponovanje, n-dama
---
## Šta je

Tabela se umesto red po red čita po kosim linijama. Korak gore-desno smanji red za jedan i poveća kolonu za jedan, pa se njihov **zbir** ne menja. Zato svaka takva dijagonala ima svoj broj:

```niz
red 0 | 0 1 [2] 3
red 1 | 1 [2] 3 4
red 2 | [2] 3 4 5
```

U poljima je zbir reda i kolone. Označena su ona sa zbirom 2. Tabela sa m redova i n kolona ima zbirove od 0 do m + n − 2, dakle m + n − 1 dijagonala.

Kod dijagonala u drugom smeru, dole-desno, rastu i red i kolona, pa ostaje ista **razlika**. Tako se u [N-Queens](problem:0051) za svaku damu jednim brojem zna koju dijagonalu zauzima.

## Gde počinje i gde se završava

U redu r dijagonala sa zbirom s stoji u koloni s − r. Ta kolona mora da postoji, pa red ima dve granice:

- s − r ≤ n − 1, dakle r nije manji od s − (n − 1);
- s − r ≥ 0, dakle r nije veći od s.

Uz to je r uvek od 0 do m − 1. Odatle sledi ceo postupak:

```rust
/// Polja sa zbirom `sum`, odozgo nadole.
fn diagonal(rows: usize, cols: usize, sum: usize) -> Vec<(usize, usize)> {
    let top = sum.saturating_sub(cols - 1);
    let bottom = sum.min(rows - 1);
    (top..=bottom).map(|r| (r, sum - r)).collect()
}

assert_eq!(diagonal(3, 4, 0), [(0, 0)]);
assert_eq!(diagonal(3, 4, 2), [(0, 2), (1, 1), (2, 0)]);
// red 0 bi tražio kolonu 4, a nje nema
assert_eq!(diagonal(3, 4, 4), [(1, 3), (2, 2)]);
assert_eq!(diagonal(3, 4, 5), [(2, 3)]);

// Sve dijagonale zajedno imaju svako polje tačno jednom.
let total: usize = (0..3 + 4 - 1).map(|s| diagonal(3, 4, s).len()).sum();
assert_eq!(total, 12);
```

`saturating_sub` umesto broja ispod nule daje 0, a to je baš ono što prvom redu treba. Uglovi, jedan red i jedna kolona nisu poseban slučaj.

Na delu se vidi u zadatku [Diagonal Traverse](problem:0498#granice), gde se svaka druga dijagonala čita unazad.

## Razvrstavanje umesto računanja

Drugi način ne računa granice. Tabela se pročita običnim redom, a svako polje ode u grupu svoga zbira:

```rust
fn groups(grid: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let longest = grid.iter().map(Vec::len).max().unwrap_or(0);
    let mut groups = vec![Vec::new(); grid.len() + longest];
    for (r, row) in grid.iter().enumerate() {
        for (c, &value) in row.iter().enumerate() {
            groups[r + c].push(value);
        }
    }
    groups.retain(|group| !group.is_empty());
    groups
}

// Redovi ne moraju da budu iste dužine.
let grid = vec![vec![1, 2, 3], vec![4], vec![5, 6]];
assert_eq!(groups(&grid), vec![vec![1], vec![2, 4], vec![3, 5], vec![6]]);
```

Svaka grupa je uređena po redovima, jer se redovi čitaju redom. Cena su spiskovi, po jedan za svaku dijagonalu. Zato je ovo izbor kad su redovi različite dužine, a za pravilnu tabelu su granice brže. Koraci su u [prvom rešenju istog zadatka](problem:0498#grupe).

## Promena smera

Kad se dijagonale čitaju naizmenično, smer ne mora da se pamti: zbir se na prelazu poveća za jedan, pa [parnost](pojam:parnost) zbira kaže smer. Ko hoda polje po polje, mora da pazi na uglove, jer tamo važe dve ivice odjednom. To je [drugo rešenje](problem:0498#hod).

## Zašto baš dijagonale

Kod mnogih tabela [dinamičkog programiranja](pojam:dinamicko-programiranje) polje zavisi od levog, gornjeg i gornjeg levog suseda. Svi oni imaju manji zbir. Polja istog zbira zato ne zavise jedno od drugog, i smeju da se računaju bilo kojim redom, pa i istovremeno. Tako se ubrzava, na primer, [rastojanje izmene](pojam:rastojanje-izmene).

```rust
// Broj puteva desno i dole, računat dijagonalu po dijagonalu.
let (rows, cols) = (4, 5);
let mut paths = vec![vec![1_u32; cols]; rows];
for sum in 2..rows + cols - 1 {
    for r in 1..rows {
        // samo unutrašnja polja sa ovim zbirom
        if sum > r && sum - r < cols {
            let c = sum - r;
            paths[r][c] = paths[r - 1][c] + paths[r][c - 1];
        }
    }
}
assert_eq!(paths[3][4], 35);
```

## Kada ne pomaže

- **Redosled nije bitan.** Red po red je jednostavnije i brže, jer se memorija čita redom.
- **Tabela je mnogo veća od keša.** Susedna polja dijagonale su u različitim redovima, pa se svako donosi posebno. Tada je bolje čitati red po red, a svaki broj upisati na izračunato mesto.

## Zamke

- **Zbir ili razlika.** Dijagonale gore-desno imaju isti zbir, a dole-desno istu razliku. Razlika može da bude negativna, pa se kao mesto u nizu koristi r + (n − 1) − c.
- **Provera samo na kvadratu.** Kad je m = n, zamena redova i kolona u granicama ne pravi grešku. Probaj 2 × 5, 5 × 2, 1 × n i n × 1.
- **Broj dijagonala.** Ima ih m + n − 1, a ne m + n.

## Složenost

O(m · n) vremena, jer se svako polje dodirne jednom. Sa granicama je dodatna memorija O(1), a sa grupama O(m · n).
