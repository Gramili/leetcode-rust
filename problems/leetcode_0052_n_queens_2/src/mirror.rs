//! Bitmaske nad pola table, pa puta dva.
//! Vreme O(n!), dodatna memorija O(n).

pub fn total_n_queens(n: i32) -> i32 {
    /// Dama u ovom redu ide na neku od kolona iz `free`.
    fn count(all: u32, free: u32, cols: u32, right: u32, left: u32) -> i32 {
        let (mut free, mut total) = (free, 0);
        while free != 0 {
            let queen = free & free.wrapping_neg(); // najniža jedinica
            free ^= queen;
            let cols = cols | queen;
            if cols == all {
                return 1; // poslednji red ima najviše jedno mesto
            }
            // U redu ispod su dijagonale za jednu kolonu dalje.
            let right = (right | queen) << 1;
            let left = (left | queen) >> 1;
            let next = all & !(cols | right | left);
            total += count(all, next, cols, right, left);
        }
        total
    }

    if n == 1 {
        return 1; // jedina tabla koja je sama sebi ogledalo
    }
    let all = (1 << n) - 1;
    let half = (1 << (n / 2)) - 1;

    // Prva dama samo u levoj polovini.
    let mut total = count(all, half, 0, 0, 0);
    if n % 2 == 1 {
        // Prva u sredini: ogledalo je ne pomera, pa se deli drugi red.
        let queen = 1 << (n / 2);
        let free = half & !(queen >> 1);
        total += count(all, free, queen, queen << 1, queen >> 1);
    }
    2 * total // svaki raspored ima i svoju sliku u ogledalu
}
