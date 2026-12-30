//! Ista rekurzija, uz mapu već izračunatih odgovora. Različitih brojeva je
//! najviše dva po polovljenju: O(log n) vremena i memorije.

use std::collections::HashMap;

pub fn integer_replacement(n: i32) -> i32 {
    fn steps(n: i32, known: &mut HashMap<i32, i32>) -> i32 {
        if n == 1 {
            return 0;
        }
        if let Some(&answer) = known.get(&n) {
            // Isti broj je već rešen, drugim putem.
            return answer;
        }
        let answer = if n % 2 == 0 {
            1 + steps(n / 2, known)
        } else {
            // Korak ±1 i polovljenje zajedno; n + 1 se nigde ne računa.
            let down = steps(n / 2, known);
            let up = steps(n / 2 + 1, known);
            2 + down.min(up)
        };
        known.insert(n, answer);
        answer
    }

    steps(n, &mut HashMap::new())
}
