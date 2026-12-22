//! Rekurzija sa pamćenjem: isti račun, ali svako polje samo jednom.
//! Vreme O(m · n), memorija O(m · n).

pub fn unique_paths(m: i32, n: i32) -> i32 {
    /// Broj puteva od polja (row, col) do donjeg desnog ugla.
    fn paths(row: usize, col: usize, known: &mut [Vec<i32>]) -> i32 {
        // Na donjoj ili desnoj ivici je put samo jedan, pravo do cilja.
        if row == known.len() - 1 || col == known[0].len() - 1 {
            return 1;
        }
        // Puteva uvek ima bar jedan, pa 0 sigurno znači "nije računato".
        if known[row][col] != 0 {
            return known[row][col];
        }
        let down = paths(row + 1, col, known);
        let right = paths(row, col + 1, known);
        // Upis pre povratka: sledeći ko pita dobija gotov broj.
        known[row][col] = down + right;
        down + right
    }

    let mut known = vec![vec![0; n as usize]; m as usize];
    paths(0, 0, &mut known)
}
