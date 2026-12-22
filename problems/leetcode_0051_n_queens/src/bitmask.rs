//! Zauzeta polja sledećeg reda su tri broja; slobodna se dobiju odjednom.
//! Vreme O(n!), dodatna memorija O(n) bez rezultata.

pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {
    /// Bit k znači: kolona k u redu koji je na potezu.
    #[derive(Default)]
    struct Taken {
        cols: u32,
        right: u32, // dijagonale koje se spuštaju udesno
        left: u32,  // dijagonale koje se spuštaju ulevo
    }

    fn place(
        lines: &[String],
        taken: Taken,
        queens: &mut Vec<usize>,
        found: &mut Vec<Vec<String>>,
    ) {
        if queens.len() == lines.len() {
            let line = |&col: &usize| lines[col].clone();
            found.push(queens.iter().map(line).collect());
            return;
        }
        let all = (1 << lines.len()) - 1;
        let mut free = all & !(taken.cols | taken.right | taken.left);
        while free != 0 {
            let queen = free & free.wrapping_neg(); // najniža jedinica
            free ^= queen;

            // Red niže se dijagonale pomere za po jednu kolonu.
            let next = Taken {
                cols: taken.cols | queen,
                right: (taken.right | queen) << 1,
                left: (taken.left | queen) >> 1,
            };
            queens.push(queen.trailing_zeros() as usize);
            place(lines, next, queens, found);
            queens.pop(); // maske se ne vraćaju: svaki poziv ima svoje
        }
    }

    let n = n as usize;
    // Različitih redova table ima samo n, pa se naprave jednom.
    let line = |col| ".".repeat(col) + "Q" + &".".repeat(n - 1 - col);
    let lines: Vec<String> = (0..n).map(line).collect();
    let mut found = Vec::new();
    let mut queens = Vec::with_capacity(n);
    place(&lines, Taken::default(), &mut queens, &mut found);
    found
}
