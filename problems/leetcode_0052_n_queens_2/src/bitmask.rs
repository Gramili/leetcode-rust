//! Zauzete kolone i dijagonale su tri broja; same dame se ne pamte.
//! Vreme O(n!), dodatna memorija O(n).

pub fn total_n_queens(n: i32) -> i32 {
    /// Bit k u svakoj maski je kolona k u redu koji je na potezu.
    fn count(all: u32, cols: u32, right: u32, left: u32) -> i32 {
        if cols == all {
            return 1; // u svakoj koloni je dama, pa su i redovi puni
        }
        let mut total = 0;
        let mut free = all & !(cols | right | left);
        while free != 0 {
            let queen = free & free.wrapping_neg(); // najniža jedinica
            free ^= queen;
            // U redu ispod su dijagonale za jednu kolonu dalje.
            let right = (right | queen) << 1;
            let left = (left | queen) >> 1;
            total += count(all, cols | queen, right, left);
        }
        total
    }

    count((1 << n) - 1, 0, 0, 0)
}
