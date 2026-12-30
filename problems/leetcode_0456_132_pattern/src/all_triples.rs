//! Sve trojke mesta i < j < k, redom.
//! Vreme O(n³), dodatna memorija O(1).

pub fn find132pattern(nums: Vec<i32>) -> bool {
    for i in 0..nums.len() {
        for j in i + 1..nums.len() {
            // Srednji mora da bude veći od prvog, inače između njih
            // nema mesta ni za jedan broj.
            if nums[j] <= nums[i] {
                continue;
            }
            for k in j + 1..nums.len() {
                if nums[i] < nums[k] && nums[k] < nums[j] {
                    return true;
                }
            }
        }
    }
    false
}
