//! Uredi prefiksne zbirove, pa parove sa razlikom k nađi sa dva pokazivača.

/// O(n log n) za svaki ulaz, bez heširanja.
pub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {
    // (zbir prvih `at` brojeva, at); prazan početak ima zbir 0
    let mut sums = Vec::with_capacity(nums.len() + 1);
    let mut sum = 0;
    sums.push((0, 0));
    for (x, at) in nums.into_iter().zip(1..) {
        sum += x;
        sums.push((sum, at));
    }
    // po zbiru, a kod istog zbira po mestu
    sums.sort_unstable();

    let (mut best, mut j) = (0, 0);
    for same in sums.chunk_by(|a, b| a.0 == b.0) {
        // najranije mesto sa ovim zbirom je najbolji početak
        let (low, start) = same[0];
        // i64: zbir uvećan za k ne mora da stane u 32 bita
        let wanted = i64::from(low) + i64::from(k);
        // Traženi zbirovi rastu, pa se j nikad ne vraća.
        while j < sums.len() && i64::from(sums[j].0) <= wanted {
            if i64::from(sums[j].0) == wanted {
                best = best.max(sums[j].1 - start);
            }
            j += 1;
        }
    }
    best
}
