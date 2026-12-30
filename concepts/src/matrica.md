---
title: Matrix
serbian: Matrica
summary: Tabela sa redovima i kolonama. U Rustu obično niz redova ili jedan dugačak niz.
related: retka-matrica, vec, niz, transponovanje, obilazak-po-spirali, kretanje-po-mrezi, oznake-u-prvom-redu-i-koloni, stepenicasta-pretraga, pretraga-u-dubinu, histogram, dp-po-intervalima, obilazak-po-dijagonalama
---
## Šta je matrica

Matrica je tabela u kojoj se do polja dolazi preko dva broja: reda i kolone. Koristi se za slike, mape i table za igru, ali i kao **tabela međurezultata**, u kojoj polje (i, j) čuva odgovor na pitanje o nekom paru i i j.

```niz
red 0 | 1 2 3
red 1 | 4 [5] 6
```

Uobičajen zapis je `grid[red][kolona]`, dakle prvo red, pa kolona. Označeno polje je `grid[1][1]`.

## Niz nizova

```rust
let (rows, cols) = (2, 3);
let mut grid = vec![vec![0; cols]; rows];
grid[1][2] = 6;

assert_eq!(grid, [[0, 0, 0], [0, 0, 6]]);
assert_eq!(grid.len(), rows);
assert_eq!(grid[0].len(), cols);
```

`vec![vec![0; cols]; rows]` pravi zaseban niz za svaki red. U nekim jezicima sličan zapis napravi više referenci na **isti** red, pa izmena jednog polja promeni celu kolonu. U Rustu se to ne dešava, jer se unutrašnji niz kopira.

## Jedan dugačak niz

Cela tabela može da stane u jedan `Vec`, red po red. Polje (r, c) je tada na indeksu `r * cols + c`:

```niz
ista tabela | 1 2 3 4 [5] 6
```

```rust
let cols = 3;
let grid = vec![1, 2, 3, 4, 5, 6];
let at = |r: usize, c: usize| grid[r * cols + c];

assert_eq!(at(1, 1), 5);
assert_eq!(at(0, 2), 3);
```

Memorija se zauzima jednom, a podaci su jedni do drugih, pa je ovaj oblik obično brži. Niz nizova je čitljiviji i dovoljan za većinu zadataka.

Ako su dimenzije poznate pri prevođenju, postoji i treća mogućnost, `[[0; 3]; 2]`, koja ne zauzima memoriju na heap-u.

## Redosled prolaska

Red po red je brže nego kolona po kolona, iako je broj koraka isti. Procesor učitava susedne podatke odjednom, a susedi u memoriji su polja istog reda. Kod množenja matrica se zato petlje ređaju tako da najdublja ide duž reda; koliko to vredi vidi se [u merenju](problem:0311#poredjenje).

Kad su skoro sva polja nule, umesto cele tabele se čuvaju samo popunjena: [retka matrica](pojam:retka-matrica).

## Tabela međurezultata

Kad polje zavisi od susednih, tabela se popunjava redosledom u kom su potrebna polja već izračunata. Primer je broj puteva od gornjeg levog do donjeg desnog ugla, ako se ide samo desno i dole:

```rust
fn paths(rows: usize, cols: usize) -> u64 {
    let mut grid = vec![vec![1; cols]; rows]; // ivice: jedan put
    for r in 1..rows {
        for c in 1..cols {
            grid[r][c] = grid[r - 1][c] + grid[r][c - 1];
        }
    }
    grid[rows - 1][cols - 1]
}

assert_eq!(paths(3, 3), 6);
assert_eq!(paths(3, 7), 28);
```

Svako polje koristi samo red iznad i svoj red. Zato cela tabela nije ni potrebna: dovoljan je jedan red koji se prepisuje.

## Na šta paziti

- **Memorija raste sa proizvodom.** Tabela od 10.000 puta 10.000 bajtova zauzima 100 MB.
- **Zamenjeni red i kolona.** U kvadratnoj tabeli takva greška može dugo da ostane neprimećena. Testiraj i sa pravougaonom.
- **Susedi na ivici.** Za `r = 0` izraz `r - 1` sa tipom `usize` prekida program.

Okretanje tabele u mestu je zadatak [Rotate Image](problem:0048#obrni_transponuj).
