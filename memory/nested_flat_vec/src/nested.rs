/// Broj iz drugog reda i treće kolone.
pub fn run(rows: usize) -> i32 {
    // Prvo mesto samo za zapise o redovima, bez ijednog broja.
    let mut table: Vec<Vec<i32>> = Vec::with_capacity(rows);
    for r in 1..=rows as i32 {
        // Svaki red traži i svoj blok.
        table.push(vec![10 * r + 1, 10 * r + 2, 10 * r + 3]);
    }
    let row: &Vec<i32> = &table[1];
    row[2]
}
