//! Uredi brojeve, prebroj svaku grupu jednakih, pa uredi i grupe.

/// Vreme O(n log n), dodatna memorija O(d) za grupe, d različitih brojeva.
pub fn top_k_frequent(mut nums: Vec<i32>, k: i32) -> Vec<i32> {
    // Posle ovoga jednaki brojevi stoje jedan do drugog.
    nums.sort_unstable();
    // Grupa se svodi na par (koliko ih je, koji broj).
    let mut groups: Vec<(usize, i32)> = nums
        .chunk_by(|a, b| a == b)
        .map(|group| (group.len(), group[0]))
        .collect();
    // Najčešći napred: zato se b poredi sa a, a ne obrnuto.
    groups.sort_unstable_by(|a, b| b.cmp(a));
    groups.iter().take(k as usize).map(|&(_, x)| x).collect()
}
