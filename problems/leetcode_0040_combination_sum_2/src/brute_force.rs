//! Gruba sila: svi podskupovi, a skup odbacuje ponovljene.
//! Vreme O(n · 2ⁿ), dodatna memorija O(n) bez skupa.

use std::collections::HashSet;

pub fn combination_sum2(
    // Niz je naš: sme da se sortira na mestu.
    mut candidates: Vec<i32>,
    target: i32,
) -> Vec<Vec<i32>> {
    // Uz sortiran ulaz je i svaka kombinacija sortirana, pa su dve iste
    // zaista jednake.
    candidates.sort_unstable();
    let mut found = HashSet::new();

    // Bit i u mask kaže da li je uzet broj na mestu i.
    for mask in 1_u128..1 << candidates.len() {
        let chosen: Vec<i32> = candidates
            .iter()
            .enumerate()
            .filter(|&(i, _)| (mask >> i) & 1 == 1)
            .map(|(_, &x)| x)
            .collect();

        // Ista kombinacija može da stigne od raznih primeraka istog broja.
        if chosen.iter().sum::<i32>() == target {
            found.insert(chosen);
        }
    }

    found.into_iter().collect()
}
