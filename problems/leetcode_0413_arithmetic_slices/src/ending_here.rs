//! Za svako mesto: koliko se ispravnih delova završava baš na njemu.

/// Vreme O(n), dodatna memorija O(1).
pub fn number_of_arithmetic_slices(nums: Vec<i32>) -> i32 {
    let mut ending_here = 0;
    let mut total = 0;
    for triple in nums.windows(3) {
        let [a, b, c] = [triple[0], triple[1], triple[2]].map(i64::from);
        ending_here = if c - b == b - a {
            // svi sa prethodnog mesta se produže, i još jedan nov: a, b, c
            ending_here + 1
        } else {
            0
        };
        total += ending_here;
    }
    total
}
