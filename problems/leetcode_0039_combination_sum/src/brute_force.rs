//! Gruba sila: svi nizovi izbora, pa sortiranje i skup protiv ponavljanja.
//! Vreme O(h · nʰ), dodatna memorija O(h) bez skupa.

use std::collections::HashSet;

pub fn combination_sum(candidates: Vec<i32>, target: i32) -> Vec<Vec<i32>> {
    /// Dopunjava chosen do zbira svim brojevima, bez obzira na redosled.
    fn extend(
        candidates: &[i32],
        left: i32, // koliko još nedostaje do zbira
        chosen: &mut Vec<i32>,
        found: &mut HashSet<Vec<i32>>,
    ) {
        if left == 0 {
            // 2 2 3 i 3 2 2 su ista kombinacija. Sortirane su jednake, pa
            // skup zadrži samo jednu.
            let mut sorted = chosen.clone();
            sorted.sort_unstable();
            found.insert(sorted);
            return;
        }
        // Na svako mesto može da dođe svaki broj koji staje.
        for &x in candidates {
            if x <= left {
                chosen.push(x);
                extend(candidates, left - x, chosen, found);
                chosen.pop();
            }
        }
    }

    let mut found = HashSet::new();
    extend(&candidates, target, &mut Vec::new(), &mut found);
    found.into_iter().collect()
}
