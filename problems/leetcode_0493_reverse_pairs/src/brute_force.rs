//! Gruba sila: svako mesto se uporedi sa svim kasnijim.

/// O(n²) vremena, bez dodatne memorije.
pub fn reverse_pairs(nums: Vec<i32>) -> i32 {
    let mut count = 0;
    for (i, &x) in nums.iter().enumerate() {
        // dvostruki broj ne staje uvek u i32, pa se računa u i64
        let x = i64::from(x);
        for &y in &nums[i + 1..] {
            count += i32::from(x > 2 * i64::from(y));
        }
    }
    count
}
