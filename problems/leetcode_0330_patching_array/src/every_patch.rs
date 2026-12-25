//! Svi dodaci: nijedan, pa jedan, pa dva... dok se ne pokrije ceo opseg.

/// Prvi broj dodataka sa kojim uspe bar jedan izbor je najmanji.
pub fn min_patches(nums: Vec<i32>, n: i32) -> i32 {
    /// Koji zbirovi postoje kad se doda i `x`; mesto u nizu je zbir.
    fn with(sums: &[bool], x: usize) -> Vec<bool> {
        (0..sums.len())
            .map(|s| sums[s] || (s >= x && sums[s - x]))
            .collect()
    }

    /// Može li sa još tačno `left` dodataka, od kojih nijedan nije manji
    /// od `from`? Tako se isti skup ne proba u više redosleda.
    fn covers(sums: &[bool], from: usize, left: usize) -> bool {
        if left == 0 {
            return sums.iter().all(|&exists| exists);
        }
        (from..sums.len()).any(|x| covers(&with(sums, x), x, left - 1))
    }

    let mut sums = vec![false; n as usize + 1];
    sums[0] = true; // prazan zbir
    for x in nums {
        sums = with(&sums, x as usize);
    }
    (0..)
        .find(|&count| covers(&sums, 1, count))
        .expect("n jedinica uvek pokrije sve") as i32
}
