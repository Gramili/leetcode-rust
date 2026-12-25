//! Najveći broj desno od svakog mesta se izračuna unapred.

/// Za sredinu je dovoljno znati najmanji levo i najveći desno.
pub fn increasing_triplet(nums: Vec<i32>) -> bool {
    // largest_after[i] je najveći broj strogo desno od mesta i
    let mut largest_after = vec![i32::MIN; nums.len()];
    for i in (1..nums.len()).rev() {
        largest_after[i - 1] = largest_after[i].max(nums[i]);
    }
    let mut smallest = i32::MAX;
    for (&middle, &largest) in nums.iter().zip(&largest_after) {
        // smallest je najmanji broj levo od sredine
        if smallest < middle && middle < largest {
            return true;
        }
        smallest = smallest.min(middle);
    }
    false
}
