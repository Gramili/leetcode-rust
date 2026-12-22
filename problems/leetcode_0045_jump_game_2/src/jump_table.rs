//! Za svako mesto se pamti najmanji broj skokova do njega.
//! Vreme O(n²), dodatna memorija O(n).

pub fn jump(nums: Vec<i32>) -> i32 {
    let last = nums.len() - 1;

    // i32::MAX znači da do mesta još nije nađen nijedan put.
    let mut jumps = vec![i32::MAX; nums.len()];
    jumps[0] = 0;

    for from in 0..last {
        // Sva ranija mesta su obrađena, pa je jumps[from] konačan.
        let reach = (from + nums[from] as usize).min(last);
        let next = jumps[from] + 1;
        for best in &mut jumps[from + 1..=reach] {
            *best = next.min(*best);
        }
    }
    jumps[last]
}
