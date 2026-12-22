/// Broj iz drugog reda i treće kolone.
pub fn run(rows: usize) -> i32 {
    let width = 3;
    // Jedno mesto za sve brojeve, traženo jednom.
    let mut table: Vec<i32> = Vec::with_capacity(rows * width);
    for r in 1..=rows as i32 {
        // Red se dopisuje odmah iza prethodnog.
        table.extend([10 * r + 1, 10 * r + 2, 10 * r + 3]);
    }
    // Broji se od nule: drugi red, treća kolona.
    let (row, col) = (1, 2);
    let at = row * width + col;
    table[at]
}
