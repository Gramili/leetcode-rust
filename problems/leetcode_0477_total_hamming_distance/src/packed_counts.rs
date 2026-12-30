//! Četiri mesta odjednom: četiri brojača od po osam bita u jednom broju.

/// Isti brojevi jedinica, ali se niz prolazi 8 puta umesto 30.
pub fn total_hamming_distance(nums: Vec<i32>) -> i32 {
    // po jedan bit u svakom od četiri bajta
    const LANES: i32 = 0x0101_0101;
    let mut ones = [0; 32];
    // brojač od osam bita staje do 255, pa grupa ne sme da bude veća
    for group in nums.chunks(255) {
        for place in 0..8 {
            // mesta place, place + 8, place + 16 i place + 24 zajedno
            let sums = group
                .iter()
                .fold(0_i32, |all, x| all.wrapping_add((x >> place) & LANES));
            // svaki bajt zbira je broj jedinica na svom mestu
            for (lane, count) in sums.to_le_bytes().into_iter().enumerate() {
                ones[place + 8 * lane] += i32::from(count);
            }
        }
    }
    let n = nums.len() as i32;
    ones.iter().map(|ones| ones * (n - ones)).sum()
}
