//! Isto stanje tri maske daje isti broj, pa se računa samo jednom.
//! Vreme O(8ⁿ), dodatna memorija O(8ⁿ).

use std::collections::HashMap;

pub fn total_n_queens(n: i32) -> i32 {
    type State = (u32, u32, u32); // kolone, desne i leve dijagonale

    fn count(
        all: u32, // sve kolone table
        state: State,
        known: &mut HashMap<State, i32>,
    ) -> i32 {
        let (cols, right, left) = state;
        if cols == all {
            return 1;
        }
        if let Some(&total) = known.get(&state) {
            return total; // drugim putem se već stiglo dovde
        }
        let mut total = 0;
        let mut free = all & !(cols | right | left);
        while free != 0 {
            let queen = free & free.wrapping_neg(); // najniža jedinica
            free ^= queen;
            let next = (
                cols | queen,
                // Bitovi van table se brišu, inače bi ista stanja
                // izgledala različito.
                ((right | queen) << 1) & all,
                (left | queen) >> 1,
            );
            total += count(all, next, known);
        }
        known.insert(state, total);
        total
    }

    count((1 << n) - 1, (0, 0, 0), &mut HashMap::new())
}
