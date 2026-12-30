//! Svaki prozor se prepiše i uredi ispočetka.
//! O(k · n log k) vremena, O(k) dodatne memorije.

/// Isti niz služi za sve kopije, pa se memorija zauzima jednom.
pub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {
    let k = k as usize;
    let mut sorted = Vec::with_capacity(k);
    let windows = nums.windows(k);
    windows
        .map(|window| {
            sorted.clear();
            sorted.extend_from_slice(window);
            sorted.sort_unstable();
            // Kad je k neparan, oba mesta su isto, pa je prosek taj broj.
            let (lower, upper) = (sorted[(k - 1) / 2], sorted[k / 2]);
            // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.
            (i64::from(lower) + i64::from(upper)) as f64 / 2.0
        })
        .collect()
}
