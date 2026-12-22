//! Prolaz do prvog broja koji nije manji. Vreme O(n), memorija O(1).

pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {
    nums.iter()
        // Prvi broj koji je jednak ili veći: tu je mesto u oba slučaja.
        .position(|&x| x >= target)
        // Svi su manji: broj ide na kraj.
        .unwrap_or(nums.len()) as i32
}
