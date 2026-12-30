//! Od svakog mesta: broj jedinice udesno do prve nule.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    let mut best = 0;
    for start in 0..nums.len() {
        // Koliko jedinica stoji zaredom počev od ovog mesta.
        let run = nums[start..].iter().take_while(|&&x| x == 1).count();
        best = best.max(run);
    }
    best as i32
}
