//! Od svakog mesta: idi udesno do druge nule.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    let mut best = 0;
    for start in 0..nums.len() {
        let mut zeros = 0;
        for (len, &x) in (1..).zip(&nums[start..]) {
            zeros += 1 - x;
            // Jedna nula sme da se okrene, druga više ne.
            if zeros == 2 {
                break;
            }
            best = best.max(len);
        }
    }
    best
}
