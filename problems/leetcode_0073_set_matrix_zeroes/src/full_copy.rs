//! Nule se traže u kopiji, a brišu se redovi i kolone u pravoj tabeli.
//! Vreme O(m · n · (m + n)) u najgorem slučaju, dodatna memorija O(m · n).

pub fn set_zeroes(matrix: &mut Vec<Vec<i32>>) {
    // Kopija čuva polazno stanje. Nule upisane usput se u njoj ne vide,
    // pa ne mogu da se pomešaju sa pravima.
    let original = matrix.clone();

    for (r, row) in original.iter().enumerate() {
        for (c, &value) in row.iter().enumerate() {
            if value == 0 {
                // Ceo red je u jednom komadu memorije.
                matrix[r].fill(0);
                // Kolona je raštrkana: iz svakog reda po jedno polje.
                for line in matrix.iter_mut() {
                    line[c] = 0;
                }
            }
        }
    }
}
