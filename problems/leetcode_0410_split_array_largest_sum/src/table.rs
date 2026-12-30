//! Tabela po broju delova: poslednji rez se bira probom svih mesta.

/// `best[end]` je najmanji mogući najveći zbir za prvih `end` brojeva.
pub fn split_array(nums: Vec<i32>, k: i32) -> i32 {
    let n = nums.len();
    // sums[i] je zbir prvih i brojeva, pa je deo od a do b razlika dva
    let mut sums = vec![0; n + 1];
    for (i, &x) in nums.iter().enumerate() {
        sums[i + 1] = sums[i] + x;
    }
    // sa jednim delom nema izbora
    let mut best = sums.clone();
    for parts in 2..=k as usize {
        // od kraja: levo od end još stoje vrednosti za jedan deo manje
        for end in (parts..=n).rev() {
            let mut least = i32::MAX;
            // ispred reza mora da ostane bar parts - 1 brojeva
            for cut in parts - 1..end {
                let worst = best[cut].max(sums[end] - sums[cut]);
                least = least.min(worst);
            }
            best[end] = least;
        }
    }
    best[n]
}
