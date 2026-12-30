//! Svaki broj dobije slučajan ključ od 64 bita, pa se uredi po ključu.
//! Vreme je kao kod svakog sortiranja, O(n log n).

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
        // Ključ se izvlači jednom po broju, pre sortiranja.
        let mut keyed: Vec<(u64, i32)> = self.original.iter().map(|&x| (self.next(), x)).collect();
        keyed.sort_unstable_by_key(|&(key, _)| key);
        // Ključevi su odradili svoje, ostaju brojevi.
        keyed.into_iter().map(|(_, x)| x).collect()
    }

    /// Sledećih 64 slučajna bita (SplitMix64).
    fn next(&self) -> u64 {
        // Brojač sa stalnim korakom, pa tri mešanja.
        let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);
        self.state.set(z);
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
}
