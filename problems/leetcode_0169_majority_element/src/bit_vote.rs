//! Glasanje za svaki od 32 bita posebno: većina bita je bit većine.
//! Vreme O(32 · n), dodatna memorija O(1).

pub fn majority_element(nums: Vec<i32>) -> i32 {
    let half = nums.len() / 2;
    let mut answer = 0u32;
    for bit in 0..32 {
        // Koliko brojeva ima jedinicu na ovom mestu.
        let ones = nums.iter().filter(|&&x| (x as u32 >> bit) & 1 == 1).count();
        if ones > half {
            answer |= 1 << bit;
        }
    }
    answer as i32
}
