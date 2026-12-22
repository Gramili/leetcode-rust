//! Svi rasporedi sa po jednom damom u redu i koloni, pa provera dijagonala.
//! Vreme O(n² · n!), dodatna memorija O(n) bez rezultata.

pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {
    /// Da li se nijedne dve dame ne gledaju po dijagonali?
    fn peaceful(queens: &[usize]) -> bool {
        // Na dijagonali je razmak kolona jednak razmaku redova.
        (0..queens.len()).all(|low| {
            let gap = |top: usize| queens[low].abs_diff(queens[top]);
            !(0..low).any(|top| gap(top) == low - top)
        })
    }

    /// Redovi od `row` nadole dobijaju preostale kolone, na sve načine.
    fn arrange(
        queens: &mut [usize], // kolona dame u svakom redu
        row: usize,
        found: &mut Vec<Vec<String>>,
    ) {
        let n = queens.len();
        if row == n {
            // Raspored je potpun. Tek sada se proveravaju dijagonale.
            if peaceful(queens) {
                let empty = |count| ".".repeat(count);
                let line = |&col| empty(col) + "Q" + &empty(n - 1 - col);
                found.push(queens.iter().map(line).collect());
            }
            return;
        }
        for other in row..n {
            queens.swap(row, other); // ovaj red uzima kolonu
            arrange(queens, row + 1, found);
            queens.swap(row, other); // vrati kako je bilo
        }
    }

    // Svaka kolona je u nizu tačno jednom, pa se dame nikad ne
    // gledaju uspravno.
    let mut queens: Vec<usize> = (0..n as usize).collect();
    let mut found = Vec::new();
    arrange(&mut queens, 0, &mut found);
    found
}
