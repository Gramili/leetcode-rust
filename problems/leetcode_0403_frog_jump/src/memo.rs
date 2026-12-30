//! Ista rekurzija, uz skup već ispitanih parova (kamen, skok).

use std::collections::{HashMap, HashSet};

/// Isti par se ispituje samo jednom, pa je posla najviše O(n²).
pub fn can_cross(stones: Vec<i32>) -> bool {
    fn cross(
        at: usize,
        jump: i32,
        stones: &[i32],
        index: &HashMap<i32, usize>,
        tried: &mut HashSet<(usize, i32)>,
    ) -> bool {
        if at == stones.len() - 1 {
            return true;
        }
        // par koji je već u skupu ranije nije uspeo
        if !tried.insert((at, jump)) {
            return false;
        }
        // prvo najduži: tako se pre stiže do kraja, ako put postoji
        for next in [jump + 1, jump, jump - 1] {
            if next < 1 {
                continue; // mora napred
            }
            // žaba nikad nije dalje od 1 + 2 + ... + (n - 1), zbir staje
            let place = stones[at] + next;
            if index
                .get(&place)
                .is_some_and(|&to| cross(to, next, stones, index, tried))
            {
                return true;
            }
        }
        false
    }

    // mesto u reci -> redni broj kamena
    let index = stones.iter().enumerate().map(|(i, &s)| (s, i)).collect();
    cross(0, 0, &stones, &index, &mut HashSet::new())
}
