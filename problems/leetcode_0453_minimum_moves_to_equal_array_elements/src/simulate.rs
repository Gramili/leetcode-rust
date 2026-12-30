//! Po definiciji: potez po potez, sve osim jednog najvećeg rastu za jedan.
//! Vreme O(n · K) za K poteza, dodatna memorija O(1).

pub fn min_moves(nums: Vec<i32>) -> i32 {
    // Na kraju su svi jednaki najmanjem uvećanom za broj poteza, a to ne
    // mora da stane u i32.
    let mut nums: Vec<i64> = nums.into_iter().map(i64::from).collect();
    let mut moves = 0;
    loop {
        // Mesto najvećeg i vrednost najmanjeg, u jednom prolazu.
        let (mut top, mut low) = (0, nums[0]);
        for (i, &x) in nums.iter().enumerate() {
            if x > nums[top] {
                top = i;
            }
            low = low.min(x);
        }
        if nums[top] == low {
            return moves;
        }
        // Potez: najveći stoji, a svi ostali mu se primiču.
        for (i, x) in nums.iter_mut().enumerate() {
            *x += i64::from(i != top);
        }
        moves += 1;
    }
}
