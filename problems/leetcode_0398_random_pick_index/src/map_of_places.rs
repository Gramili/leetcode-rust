//! Mapa iz broja u spisak njegovih mesta, napravljena jednom. Svaki poziv
//! je jedno traženje u mapi i jedan slučajan broj: O(1) u proseku.

use std::cell::Cell;
use std::collections::HashMap;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    // Za svaki broj sva mesta na kojima stoji, od najmanjeg.
    places: HashMap<i32, Vec<i32>>,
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
        let mut places: HashMap<i32, Vec<i32>> = HashMap::new();
        for (i, value) in nums.into_iter().enumerate() {
            places.entry(value).or_default().push(i as i32);
        }
        // Sam niz više nije potreban: sve je u mapi.
        Self {
            places,
            state: Cell::new(seed),
        }
    }

    pub fn pick(&self, target: i32) -> i32 {
        let list = &self.places[&target];
        list[self.below(list.len())]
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
