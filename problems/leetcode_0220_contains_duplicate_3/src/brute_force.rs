//! Svaki broj uporedi sa najviše `index_diff` prethodnih.

pub fn contains_nearby_almost_duplicate(nums: Vec<i32>, index_diff: i32, value_diff: i32) -> bool {
    (1..nums.len()).any(|i| {
        let oldest = i.saturating_sub(index_diff as usize);
        // abs_diff vraća u32, pa razlika uvek staje, ma kakvi da su znaci.
        nums[oldest..i]
            .iter()
            .any(|y| y.abs_diff(nums[i]) <= value_diff as u32)
    })
}
