//! Četiri polja razmenjuju brojeve u krug, prsten po prsten.
//! Vreme O(n²), dodatna memorija O(1).

pub fn rotate(matrix: &mut Vec<Vec<i32>>) {
    let n = matrix.len();

    // Prsten po prsten, od spoljnog. Kod neparnog n srednje polje miruje.
    for ring in 0..n / 2 {
        let last = n - 1 - ring;

        // Poslednje polje stranice je prvo polje sledeće, pa se ne uzima.
        for i in ring..last {
            let across = n - 1 - i;

            // Gornji broj se skloni, pa se ostala tri pomere redom.
            let top = matrix[ring][i];
            matrix[ring][i] = matrix[across][ring]; // levo ide gore
            matrix[across][ring] = matrix[last][across]; // dole ide levo
            matrix[last][across] = matrix[i][last]; // desno ide dole
            matrix[i][last] = top; // sklonjeni ide desno
        }
    }
}
