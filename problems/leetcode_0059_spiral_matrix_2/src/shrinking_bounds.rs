//! Prsten po prsten: četiri stranice, pa granice za jedno mesto ka sredini.
//! Vreme O(n²), dodatna memorija O(1).

pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {
    let size = n as usize;
    let mut matrix = vec![vec![0; size]; size];
    let mut values = 1..;

    // Spoljni prsten ide od 0 do size - 1, sledeći od 1 do size - 2.
    for first in 0..size.div_ceil(2) {
        let last = size - 1 - first;

        // Gornji red, zajedno sa oba ugla.
        for cell in &mut matrix[first][first..=last] {
            *cell = values.next().unwrap();
        }
        // Desna kolona, odozgo nadole, sa donjim uglom.
        for row in &mut matrix[first + 1..=last] {
            row[last] = values.next().unwrap();
        }
        // Donji red, zdesna nalevo. U srednjem polju je opseg prazan.
        for cell in matrix[last][first..last].iter_mut().rev() {
            *cell = values.next().unwrap();
        }
        // Leva kolona, odozdo naviše, do ispod gornjeg reda.
        for row in matrix[first..last].iter_mut().skip(1).rev() {
            row[first] = values.next().unwrap();
        }
    }

    matrix
}
