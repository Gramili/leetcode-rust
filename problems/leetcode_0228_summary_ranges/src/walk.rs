//! Jedan prolaz: opseg se zatvara na mestu posle kog nije broj za jedan veći.

pub fn summary_ranges(nums: Vec<i32>) -> Vec<String> {
    let mut ranges = Vec::new();
    let mut start = 0;
    // `end` je prvo mesto iza opsega, pa petlja ide do nums.len() uključivo:
    // tako se i poslednji opseg zatvara ovde, a ne posebno posle petlje.
    for end in 1..=nums.len() {
        // Sabiranje ne može da se prelije: iza tog broja stoji veći.
        if end < nums.len() && nums[end - 1] + 1 == nums[end] {
            continue;
        }
        let (first, last) = (nums[start], nums[end - 1]);
        ranges.push(if first == last {
            first.to_string()
        } else {
            format!("{first}->{last}")
        });
        start = end;
    }
    ranges
}
