/// Četiri broja po 16 bajtova. Početak je deljiv sa 64,
/// pa je svaki red tabele tačno jedna keš linija.
#[repr(align(64))]
pub struct Row(pub [u128; 4]);

/// Prvi red je 1, 2, 3, 4, drugi 5, 6, 7, 8, i tako redom.
pub fn build(rows: usize) -> Vec<Row> {
    let row = |r| Row([4 * r + 1, 4 * r + 2, 4 * r + 3, 4 * r + 4]);
    (0..rows as u128).map(row).collect()
}

/// Najveći zbir kolone, a tabela se čita po redovima.
pub fn largest(table: &[Row]) -> u128 {
    let mut totals = [0; 4];
    for row in table {
        // Po jedan sabirak u svaki od četiri zbira.
        for (total, cell) in totals.iter_mut().zip(&row.0) {
            *total += cell;
        }
    }
    totals.into_iter().fold(0, u128::max)
}

pub fn run(rows: usize) -> u128 {
    let table = build(rows);
    largest(&table)
}
