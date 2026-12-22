//! Tabela se gleda kao jedan dugačak uređen niz, i polovi se jednom.
//! Vreme O(log(m · n)), dodatna memorija O(1).

pub fn search_matrix(matrix: Vec<Vec<i32>>, target: i32) -> bool {
    let cols = matrix[0].len();

    // Redovi se nastavljaju jedan na drugi. Traži se u low..high,
    // gde su to mesta u tom zamišljenom nizu, a ne u tabeli.
    let (mut low, mut high) = (0, matrix.len() * cols);

    while low < high {
        let middle = low + (high - low) / 2;
        // Koliko je celih redova pre mesta, i koliko polja u svom redu.
        let value = matrix[middle / cols][middle % cols];

        if value == target {
            return true;
        }
        if value < target {
            low = middle + 1; // sve do sredine je premalo
        } else {
            high = middle; // od sredine nadalje je preveliko
        }
    }

    false
}
