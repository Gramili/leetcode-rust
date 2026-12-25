//! Gruba sila: svaki početak, pa svaki kraj, uz zbir koji se dopunjava.

/// O(n²) vremena, bez dodatne memorije.
pub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {
    // zbir do 100.000 brojeva od po 32 bita ne staje u i32
    let wanted = i64::from(lower)..=i64::from(upper);
    let mut count = 0;
    for start in 0..nums.len() {
        // zbir dela nums[start..=end] raste za po jedan broj
        let mut sum = 0;
        for &x in &nums[start..] {
            sum += i64::from(x);
            count += i32::from(wanted.contains(&sum));
        }
    }
    count
}
