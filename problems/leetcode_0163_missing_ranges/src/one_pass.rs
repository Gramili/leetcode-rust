//! Jedan prolaz kroz nums: rupa je sve između prve neproverene vrednosti i
//! sledećeg broja. Na kraj se doda čuvar upper + 1. Vreme O(n), dodatna
//! memorija O(1) osim izlaza.

pub fn find_missing_ranges(nums: Vec<i32>, lower: i32, upper: i32) -> Vec<Vec<i32>> {
    let mut out = Vec::new();
    // Najmanja vrednost za koju se još ne zna da li postoji. U i64,
    // jer upper + 1 ne mora da stane u i32.
    let mut next = i64::from(lower);
    // Čuvar upper + 1 zatvara i rupu posle poslednjeg broja.
    let ends = nums.into_iter().map(i64::from);
    for x in ends.chain([i64::from(upper) + 1]) {
        // Sve od next do x − 1 nedostaje.
        if x > next {
            out.push(vec![next as i32, (x - 1) as i32]);
        }
        // x postoji (ili je čuvar), pa je sledeća nepoznata x + 1.
        next = x + 1;
    }
    out
}
