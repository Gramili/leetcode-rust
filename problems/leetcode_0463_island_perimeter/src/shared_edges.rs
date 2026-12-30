//! Svako polje donosi četiri stranice, a svaki par susednih polja kopna
//! poništi dve. Obim je 4 · polja − 2 · parovi.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn island_perimeter(grid: Vec<Vec<i32>>) -> i32 {
    let (mut cells, mut pairs) = (0, 0);
    for (r, row) in grid.iter().enumerate() {
        // Polje je 0 ili 1, pa je zbir reda broj polja kopna u njemu.
        let here = row.iter().sum::<i32>();
        // Red bez kopna nema ni parova.
        if here == 0 {
            continue;
        }
        cells += here;
        // Parovi levo-desno: `a & b` je 1 samo kad su oba kopno.
        pairs += row.windows(2).map(|w| w[0] & w[1]).sum::<i32>();
        // Parovi gore-dole: isto, sa redom ispod. Poslednji ga nema.
        if let Some(below) = grid.get(r + 1) {
            let both = row.iter().zip(below).map(|(a, b)| a & b);
            pairs += both.sum::<i32>();
        }
    }
    4 * cells - 2 * pairs
}
