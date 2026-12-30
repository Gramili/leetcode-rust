//! Od najvišeg: svako se umetne na mesto k, a kasniji ga samo pomeraju.

use std::cmp::Reverse;

/// Umeću se redni brojevi, jer je premeštanje po 4 bajta jeftino.
pub fn reconstruct_queue(mut people: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // od najvišeg; među jednakima prvo onaj ispred kog treba manje ljudi
    people.sort_unstable_by_key(|p| (Reverse(p[0]), p[1]));
    let mut order: Vec<u32> = Vec::with_capacity(people.len());
    for (i, person) in people.iter().enumerate() {
        // u redu su samo oni koji se broje, pa je mesto baš k
        order.insert(person[1] as usize, i as u32);
    }
    // svaki član se iz spiska uzme jednom, bez kopiranja
    let take = |&i: &u32| std::mem::take(&mut people[i as usize]);
    order.iter().map(take).collect()
}
