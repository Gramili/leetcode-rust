//! Granice dijagonale: prvi i poslednji red se izračunaju unapred.

/// Dijagonala je skup polja sa istim zbirom r + c.
pub fn find_diagonal_order(mat: Vec<Vec<i32>>) -> Vec<i32> {
    let (rows, cols) = (mat.len(), mat[0].len());
    let mut order = Vec::with_capacity(rows * cols);
    for sum in 0..rows + cols - 1 {
        // kolona sum - r mora da bude od 0 do cols - 1
        let top = sum.saturating_sub(cols - 1);
        let bottom = sum.min(rows - 1);
        let first = sum - top; // kolona u najvišem redu
        let down = mat[top..=bottom]
            .iter()
            .enumerate()
            // u svakom sledećem redu je kolona za jednu manja
            .map(|(i, row)| row[first - i]);
        if sum % 2 == 0 {
            // ista polja, čitana od poslednjeg reda ka prvom
            order.extend(down.rev());
        } else {
            order.extend(down);
        }
    }
    order
}
