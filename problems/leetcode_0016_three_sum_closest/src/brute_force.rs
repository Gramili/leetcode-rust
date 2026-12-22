//! Gruba sila: isprobaj sve trojke i zapamti najbliži zbir.
//! Vreme O(n³), dodatna memorija O(1).

pub fn three_sum_closest(nums: Vec<i32>, target: i32) -> i32 {
    // Zadatak garantuje bar tri broja, pa je prvi zbir pravi kandidat.
    let mut best = nums[0] + nums[1] + nums[2];

    for i in 0..nums.len() {
        for j in i + 1..nums.len() {
            for k in j + 1..nums.len() {
                let sum = nums[i] + nums[j] + nums[k];
                // Bliži je onaj sa manjim rastojanjem, sa bilo koje strane.
                if sum.abs_diff(target) < best.abs_diff(target) {
                    best = sum;
                }
            }
        }
    }

    best
}
