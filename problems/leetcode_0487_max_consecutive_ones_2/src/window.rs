//! Klizni prozor: najduži deo u kom je najviše jedna nula.

pub fn find_max_consecutive_ones(nums: Vec<i32>) -> i32 {
    // Koliko nula sme da se okrene. Za „najviše k“ menja se samo ovo.
    const FLIPS: i32 = 1;
    let (mut left, mut zeros, mut best) = (0, 0, 0);
    for (right, &x) in nums.iter().enumerate() {
        zeros += 1 - x;
        // Previše nula: levi kraj ide dok jedna ne izađe.
        while zeros > FLIPS {
            zeros -= 1 - nums[left];
            left += 1;
        }
        best = best.max(right + 1 - left);
    }
    best as i32
}
