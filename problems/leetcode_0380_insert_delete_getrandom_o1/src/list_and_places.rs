//! Niz svih članova i mapa koja za svaki zna mesto u nizu. Obrisan se
//! zameni poslednjim, pa niz ostaje bez rupa. Sva tri poziva su O(1).

use std::collections::HashMap;
use std::collections::hash_map::{Entry, RandomState};
use std::hash::BuildHasher;

pub struct RandomizedSet {
    // Svi članovi, jedan do drugog, bilo kojim redom.
    values: Vec<i32>,
    // Za svakog člana njegovo mesto u nizu.
    place: HashMap<i32, usize>,
    // Stanje generatora slučajnih brojeva.
    state: u64,
}

impl Default for RandomizedSet {
    fn default() -> Self {
        Self::new()
    }
}

impl RandomizedSet {
    pub fn new() -> Self {
        // RandomState dobija slučajne ključeve od sistema, pa je i heš
        // bilo čega slučajan: seme bez spoljnog paketa.
        Self::with_seed(RandomState::new().hash_one(0))
    }

    /// Isto seme daje iste izbore; za testove i animaciju.
    pub fn with_seed(seed: u64) -> Self {
        Self {
            values: Vec::new(),
            place: HashMap::new(),
            state: seed,
        }
    }

    pub fn insert(&mut self, val: i32) -> bool {
        let Entry::Vacant(spot) = self.place.entry(val) else {
            return false;
        };
        // Novi ide na kraj, a to mesto je sadašnja dužina niza.
        spot.insert(self.values.len());
        self.values.push(val);
        true
    }

    pub fn remove(&mut self, val: i32) -> bool {
        // Prvo iz mape: ona kaže gde je rupa.
        let Some(hole) = self.place.remove(&val) else {
            return false;
        };
        // Poslednji prelazi u rupu, a niz se skrati za jedan.
        self.values.swap_remove(hole);
        // Ako je obrisan baš poslednji, u rupi nema nikoga.
        if let Some(&moved) = self.values.get(hole) {
            self.place.insert(moved, hole);
        }
        true
    }

    pub fn get_random(&mut self) -> i32 {
        let k = self.below(self.values.len());
        self.values[k]
    }

    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.
    fn below(&mut self, n: usize) -> usize {
        let n = n as u64;
        loop {
            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.
            self.state = self.state.wrapping_add(0x9E37_79B9_7F4A_7C15);
            let mut z = self.state;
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
