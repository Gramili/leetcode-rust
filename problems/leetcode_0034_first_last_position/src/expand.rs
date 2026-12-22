//! Nađi bilo koji pogodak, pa se širi do ivica grupe.
//! Vreme O(n) u najgorem slučaju, dodatna memorija O(1).

pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Koji od jednakih će biti nađen, dokumentacija ne obećava.
    let Ok(found) = nums.binary_search(&target) else {
        return vec![-1, -1];
    };

    // Ulevo dok je sused isti.
    let mut first = found;
    while first > 0 && nums[first - 1] == target {
        first -= 1;
    }

    // Udesno dok je sused isti.
    let mut last = found;
    while last + 1 < nums.len() && nums[last + 1] == target {
        last += 1;
    }

    vec![first as i32, last as i32]
}
