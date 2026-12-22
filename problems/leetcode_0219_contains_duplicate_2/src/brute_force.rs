//! Svaki broj uporedi sa najviše k prethodnih.

pub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {
    (1..nums.len()).any(|i| {
        // Na početku niza nema k prethodnih, pa se staje na nuli.
        let oldest = i.saturating_sub(k as usize);
        nums[oldest..i].contains(&nums[i])
    })
}
