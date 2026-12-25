//! Gruba sila: svaki početak, pa svaki kraj, uz zbir koji se dopunjava.

/// O(n²) vremena, bez dodatne memorije.
pub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {
    let mut best = 0;
    for start in 0..nums.len() {
        // zbir dela nums[start..=end] raste za po jedan broj
        let mut sum = 0;
        for (length, &x) in (1..).zip(&nums[start..]) {
            sum += x;
            // ne prekida se: i duži deo može da ima isti zbir
            if sum == k {
                best = best.max(length);
            }
        }
    }
    best
}
