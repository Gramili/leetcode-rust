//! Pretraga u širinu po stanjima: koliko je vode u svakom sudu.
//! Vreme O(m + n), dodatna memorija O(m + n), za sudove od m i n litara.

use std::collections::{HashSet, VecDeque};

pub fn can_measure_water(x: i32, y: i32, target: i32) -> bool {
    // Stanje je par (voda u prvom, voda u drugom). Na početku su prazni.
    let mut queue = VecDeque::from([(0, 0)]);
    let mut seen = HashSet::from([(0, 0)]);

    while let Some((a, b)) = queue.pop_front() {
        // Traži se ukupna količina, pa se računa voda iz oba suda.
        if a + b == target {
            return true;
        }

        // Preliva se dok se izvor ne isprazni ili se drugi ne napuni.
        let right = a.min(y - b);
        let left = b.min(x - a);
        let next = [
            (x, b),                 // napuni prvi
            (a, y),                 // napuni drugi
            (0, b),                 // isprazni prvi
            (a, 0),                 // isprazni drugi
            (a - right, b + right), // prelij iz prvog u drugi
            (a + left, b - left),   // prelij iz drugog u prvi
        ];
        for state in next {
            // Upis je tačan samo prvi put, pa se ništa ne obrađuje dvaput.
            if seen.insert(state) {
                queue.push_back(state);
            }
        }
    }

    // Sva dostižna stanja su pregledana, a tražene količine nema.
    false
}
