---
title: Matrix transpose
serbian: Transponovanje matrice
summary: Redovi postaju kolone. Zajedno sa obrtanjem redosleda daje svako okretanje tabele.
related: matrica, izmena-u-mestu, split-at-mut, swap-i-reverse, mem-swap, obilazak-po-spirali
---
## Šta je

Transponovana matrica ima na mestu (r, c) broj koji je bio na mestu (c, r). Prvi red postaje prva kolona, drugi red druga kolona:

```niz
red 0 | [1] 2 3
red 1 | 4 [5] 6
red 2 | 7 8 [9]
```

```niz
red 0 | [1] 4 7
red 1 | 2 [5] 8
red 2 | 3 6 [9]
```

Označena je glavna dijagonala. Na njoj su red i kolona isti, pa ti brojevi ostaju gde su. Transponovanje je zapravo ogledanje tabele oko dijagonale.

## U novu matricu

Najkraće se piše direktno iz definicije. Radi i za pravougaonu tabelu, kojoj se oblik pri tome promeni:

```rust
fn transposed(grid: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let cols = grid.first().map_or(0, Vec::len);
    (0..cols)
        .map(|c| grid.iter().map(|row| row[c]).collect())
        .collect()
}

let grid = vec![vec![1, 2, 3], vec![4, 5, 6]];
assert_eq!(transposed(&grid), [[1, 4], [2, 5], [3, 6]]);
```

## U mestu

Kvadratna matrica ne menja oblik, pa druga nije potrebna. Dovoljno je zameniti svaki broj iznad dijagonale sa njegovim parom ispod nje:

```rust
fn transpose(grid: &mut [Vec<i32>]) {
    for r in 0..grid.len() {
        for c in r + 1..grid.len() {
            let kept = grid[r][c];
            grid[r][c] = grid[c][r];
            grid[c][r] = kept;
        }
    }
}

let mut grid = vec![vec![1, 2, 3], vec![4, 5, 6], vec![7, 8, 9]];
transpose(&mut grid);
assert_eq!(grid, [[1, 4, 7], [2, 5, 8], [3, 6, 9]]);
```

Unutrašnja petlja počinje od `r + 1`, a ne od nule. Zamena (r, c) sa (c, r) sredi oba polja. Kad bi se prošlo kroz celu tabelu, svaki par bi se zamenio dvaput, i tabela bi ostala ista kao na početku.

Za tipove koji ne mogu da se kopiraju, kao `String`, zamena ide preko [split_at_mut](pojam:split-at-mut) i [mem::swap](pojam:mem-swap).

## U jednom nizu

Kad je tabela m × n zapisana kao jedan niz, red po red, polje (r, c) je na mestu r · n + c, računato od nule. Kolona je zato svaki n-ti element, počev od c. Tako se tekstualna tabela okreće i bez ijedne pomoćne tabele, u [Transpose File](problem:0194#niz).

## Od dva ogledanja do okretanja

Samo po sebi transponovanje nije okretanje. Ali dva ogledanja zaredom jesu:

| Okretanje | Prvi korak | Drugi korak |
|---|---|---|
| udesno za 90° | obrni redosled redova | transponuj |
| udesno za 90° | transponuj | obrni svaki red |
| ulevo za 90° | transponuj | obrni redosled redova |
| za 180° | obrni redosled redova | obrni svaki red |

```rust
fn transposed(grid: &[Vec<i32>]) -> Vec<Vec<i32>> {
    (0..grid.len())
        .map(|c| grid.iter().map(|row| row[c]).collect())
        .collect()
}

let grid = vec![vec![1, 2], vec![3, 4]];

// Udesno: prvo redovi, pa transponovanje.
let mut flipped = grid.clone();
flipped.reverse();
assert_eq!(transposed(&flipped), [[3, 1], [4, 2]]);

// Ulevo: isti koraci obrnutim redom.
let mut left = transposed(&grid);
left.reverse();
assert_eq!(left, [[2, 4], [1, 3]]);
```

Lako se proveri na jednom polju. Obrtanje redova šalje (r, c) na (n − 1 − r, c), a transponovanje zameni brojeve. Zajedno je to (c, n − 1 − r), što je pravilo za okretanje udesno.

Prvi red tabele koristi izabrano rešenje za [Rotate Image](problem:0048#obrni_transponuj). Kad je svaki red zaseban `Vec`, obrtanje redosleda redova je skoro besplatno, jer se brojevi ne pomeraju.

## Čemu još služi

- **Rad po kolonama.** Ako je operacija već napisana za redove, transponuj, primeni je, pa transponuj nazad.
- **Množenje matrica.** Kolone druge matrice se čitaju preko skokova kroz memoriju. Kad se ona prvo transponuje, čita se redom, i to se za velike matrice više nego isplati.
- **Tekst u stupcima.** Spajanje slova na istim mestima više reči je čitanje transponovane tabele.

## Keš

Transponovanje u istom koraku ide kroz jedan red i kroz jednu kolonu. Kolona je u memoriji raštrkana: svaki sledeći broj je u drugom redu. Dok cela tabela staje u keš, to se ne vidi. Za hiljade redova je čitanje po koloni višestruko sporije.

Rešenje je rad u blokovima. Tabela se podeli na male kvadrate, recimo 16 × 16, i svaki se završi pre nego što se pređe na sledeći. Broj zamena je isti, a redovi koji se koriste ostaju u kešu.

## Zamke

- **Dvostruka zamena** kad unutrašnja petlja počinje od nule.
- **Pravougaona tabela u mestu.** Za m × n se oblik menja, pa je najjednostavnije napraviti novu.
- **Pogrešan smer.** Isti koraci obrnutim redom okreću na drugu stranu. Proveri na tabeli 2 × 2 sa četiri različita broja.

## Složenost

O(m · n) vremena, jer se svako polje dodirne. U mestu je dodatna memorija O(1), a za novu tabelu O(m · n).
