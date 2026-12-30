//! Dva brojača: niz bez okretanja i niz sa najviše jednom okrenutom nulom.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    // Oba niza se završavaju na poslednjem pročitanom broju.
    let (mut clean, mut flipped, mut best) = (0, 0, 0);
    for x in nums {
        if x == 1 {
            clean += 1;
            flipped += 1;
        } else {
            // Okreće se ova nula, pa ispred nje ne sme nijedna druga.
            flipped = clean + 1;
            clean = 0;
        }
        best = best.max(flipped);
    }
    best
}
