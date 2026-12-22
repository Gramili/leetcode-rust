//! Jedan prolaz: svaki susedni par se odmah dovede u traženi odnos.

/// O(n), u mestu.
pub fn wiggle_sort(nums: &mut Vec<i32>) {
    for i in 1..nums.len() {
        let (a, b) = (nums[i - 1], nums[i]);
        // Na neparnom mestu je vrh, na parnom dolina.
        (nums[i - 1], nums[i]) = if i % 2 == 1 {
            (a.min(b), a.max(b))
        } else {
            (a.max(b), a.min(b))
        };
    }
}
