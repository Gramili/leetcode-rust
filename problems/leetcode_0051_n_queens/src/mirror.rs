//! Bitmaske nad pola table; druga polovina rešenja je slika u ogledalu.
//! Vreme O(n!), dodatna memorija O(n) bez rezultata.

pub fn solve_n_queens(n: i32) -> Vec<Vec<String>> {
    /// Bit k znači: kolona k u redu koji je na potezu.
    #[derive(Default)]
    struct Taken {
        cols: u32,
        right: u32, // dijagonale koje se spuštaju udesno
        left: u32,  // dijagonale koje se spuštaju ulevo
    }

    impl Taken {
        fn free(&self, all: u32) -> u32 {
            all & !(self.cols | self.right | self.left)
        }

        /// Šta je zauzeto u sledećem redu, kad u ovaj dođe dama.
        fn with(&self, queen: u32) -> Taken {
            Taken {
                cols: self.cols | queen,
                right: (self.right | queen) << 1,
                left: (self.left | queen) >> 1,
            }
        }
    }

    /// Dama u tekućem redu ide samo na kolone iz `free`.
    fn place(
        lines: &[String],
        taken: &Taken,
        mut free: u32,
        queens: &mut Vec<usize>,
        found: &mut Vec<Vec<String>>,
    ) {
        let n = lines.len();
        while free != 0 {
            let queen = free & free.wrapping_neg(); // najniža jedinica
            free ^= queen;
            queens.push(queen.trailing_zeros() as usize);
            if queens.len() == n {
                // Nađena tabla, pa ista ta sa kolonama u obrnutom redu.
                let line = |&col: &usize| lines[col].clone();
                let mirrored = |&col: &usize| lines[n - 1 - col].clone();
                found.push(queens.iter().map(line).collect());
                found.push(queens.iter().map(mirrored).collect());
            } else {
                let next = taken.with(queen);
                place(lines, &next, next.free((1 << n) - 1), queens, found);
            }
            queens.pop();
        }
    }

    let n = n as usize;
    if n == 1 {
        return vec![vec![String::from("Q")]]; // sama sebi je ogledalo
    }
    let line = |col| ".".repeat(col) + "Q" + &".".repeat(n - 1 - col);
    let lines: Vec<String> = (0..n).map(line).collect();
    let (mut queens, mut found) = (Vec::with_capacity(n), Vec::new());

    // Prva dama samo u levoj polovini; desnu daje ogledalo.
    let half = (1 << (n / 2)) - 1;
    let empty = Taken::default();
    place(&lines, &empty, half, &mut queens, &mut found);

    if n % 2 == 1 {
        // Prva dama u sredini ostaje u sredini i u ogledalu. Zato se
        // na pola deli izbor u drugom redu.
        let next = empty.with(1 << (n / 2));
        queens.push(n / 2);
        place(&lines, &next, next.free(half), &mut queens, &mut found);
    }
    found
}
