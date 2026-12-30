//! Fišer-Jejtsovo mešanje: na svako mesto redom dolazi slučajan broj od
//! onih koji još nisu raspoređeni. Jedna zamena po mestu, O(n).

use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    // Početni redosled; shuffle ga ne menja.
    original: Vec<i32>,
    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.
    state: Cell<u64>,
}

impl Solution {
    pub fn new(nums: Vec<i32>) -> Self {
        // RandomState dobija slučajne ključeve od sistema, pa je i heš
        // bilo čega slučajan: seme bez spoljnog paketa.
        Self::with_seed(nums, RandomState::new().hash_one(0))
    }

    /// Isto seme daje iste izbore; za testove i animaciju.
    pub fn with_seed(nums: Vec<i32>, seed: u64) -> Self {
        Self {
            original: nums,
            state: Cell::new(seed),
        }
    }

    pub fn reset(&self) -> Vec<i32> {
        self.original.clone()
    }

    pub fn shuffle(&self) -> Vec<i32> {
        let mut nums = self.original.clone();
        // Poslednjem ostaje samo njegovo mesto, pa se preskače.
        for i in 0..nums.len().saturating_sub(1) {
            // Bira se samo od i nadalje; levo od i je već rešeno.
            let k = i + self.below(nums.len() - i);
            nums.swap(i, k);
        }
        nums
    }

    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.
    fn below(&self, n: usize) -> usize {
        let n = n as u64;
        loop {
            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.
            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);
            self.state.set(z);
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^= z >> 31;
            // Gornja 64 bita proizvoda su već broj manji od n.
            let wide = z as u128 * n as u128;
            let low = wide as u64;
            // Višak koji ne može ravno da se podeli na n baca se ponovo.
            if low >= n || low >= n.wrapping_neg() % n {
                return (wide >> 64) as usize;
            }
        }
    }
}
