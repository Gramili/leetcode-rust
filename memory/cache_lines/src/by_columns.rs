/// Četiri broja po 16 bajtova. Početak je deljiv sa 64,
/// pa je svaki red tabele tačno jedna keš linija.
#[repr(align(64))]
pub struct Row(pub [u128; 4]);

/// Prvi red je 1, 2, 3, 4, drugi 5, 6, 7, 8, i tako redom.
pub fn build(rows: usize) -> Vec<Row> {
    let row = |r| Row([4 * r + 1, 4 * r + 2, 4 * r + 3, 4 * r + 4]);
    (0..rows as u128).map(row).collect()
}

pub fn sum(table: &[Row]) -> u128 {
    let mut total = 0;
    for col in 0..4 {
        // Sledeći broj iste kolone je 64 bajta dalje.
        for row in table {
            total += row.0[col];
        }
    }
    total
}

pub fn run(rows: usize) -> u128 {
    let table = build(rows);
    sum(&table)
}
