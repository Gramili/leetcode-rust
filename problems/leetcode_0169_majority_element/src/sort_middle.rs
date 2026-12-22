//! Posle uređivanja je većinski element sigurno na srednjem mestu.
//! Vreme O(n log n), dodatna memorija O(log n) za uređivanje.

pub fn majority_element(mut nums: Vec<i32>) -> i32 {
    nums.sort_unstable();
    // Blok od više od n/2 jednakih mora da prekrije sredinu.
    nums[nums.len() / 2]
}
