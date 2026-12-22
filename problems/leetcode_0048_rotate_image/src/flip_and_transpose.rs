//! Redovi se obrnu odozdo naviše, pa redovi i kolone zamene uloge.
//! Vreme O(n²), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn rotate(matrix: &mut Vec<Vec<i32>>) {
    // Poslednji red postaje prvi. Zamenjuju se samo redovi kao celine,
    // a brojevi u njima se ne pomeraju.
    matrix.reverse();

    // Transponovanje: polje (row, col) menja mesto sa poljem (col, row).
    for row in 0..matrix.len() {
        // Red iznad crte i redovi ispod nje mogu da se menjaju istovremeno.
        let (above, below) = matrix.split_at_mut(row + 1);
        let current = &mut above[row];

        // Samo desno od dijagonale, inače bi se svaki par zamenio dvaput.
        let values = &mut current[row + 1..];
        for (other, value) in below.iter_mut().zip(values) {
            std::mem::swap(value, &mut other[row]);
        }
    }
}
