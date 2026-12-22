//! Sortiraj, pa jednim prolazom izbroj najduži niz susednih vrednosti.
//! Vreme O(n log n), dodatna memorija O(1) (sortira se u mestu).

pub fn longest_consecutive(mut nums: Vec<i32>) -> i32 {
    // Posle sortiranja su vrednosti jednog niza jedna do druge.
    nums.sort_unstable();
    let (mut best, mut run) = (0, 0);
    for k in 0..nums.len() {
        run = match k.checked_sub(1).map(|j| nums[k].abs_diff(nums[j])) {
            // Ista vrednost ponovo: niz se ne produžava, ali se ni ne
            // prekida.
            Some(0) => run,
            // Tačno za jedan veća: niz raste.
            Some(1) => run + 1,
            // Prvi broj, ili rupa između dva susedna: novi niz.
            _ => 1,
        };
        best = best.max(run);
    }
    best
}
