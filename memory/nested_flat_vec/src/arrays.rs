/// Broj iz drugog reda i treće kolone.
pub fn run(rows: usize) -> i32 {
    // Širina je u tipu, pa je red običan element niza.
    let mut table: Vec<[i32; 3]> = Vec::with_capacity(rows);
    for r in 1..=rows as i32 {
        table.push([10 * r + 1, 10 * r + 2, 10 * r + 3]);
    }
    // Red je Copy: prepisuje se na stack ceo.
    let row = table[1];
    row[2]
}
