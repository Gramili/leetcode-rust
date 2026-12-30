//! Uz svaki broj samo koliko puta je unutra. Dodavanje i izbacivanje su
//! O(1), a izvlačenje prolazi kroz različite brojeve: O(n).

use std::collections::HashMap;
use std::collections::hash_map::{Entry, RandomState};
use std::hash::BuildHasher;

pub struct RandomizedCollection {
    // Broj i koliko ga puta ima; nula se ne čuva.
    count: HashMap<i32, usize>,
    // Koliko je članova ukupno, sa ponavljanjem.
    total: usize,
    // Stanje generatora slučajnih brojeva.
    state: u64,
}

impl Default for RandomizedCollection {
    fn default() -> Self {
        Self::new()
    }
}

impl RandomizedCollection {
    pub fn new() -> Self {
        // RandomState dobija slučajne ključeve od sistema, pa je i heš
        // bilo čega slučajan: seme bez spoljnog paketa.
        Self::with_seed(RandomState::new().hash_one(0))
    }

    /// Isto seme daje iste izbore; za testove i animaciju.
    pub fn with_seed(seed: u64) -> Self {
        Self {
            count: HashMap::new(),
            total: 0,
            state: seed,
        }
    }

    pub fn insert(&mut self, val: i32) -> bool {
        let times = self.count.entry(val).or_default();
        *times += 1;
        self.total += 1;
        *times == 1
    }

    pub fn remove(&mut self, val: i32) -> bool {
        let Entry::Occupied(mut times) = self.count.entry(val) else {
            return false;
        };
        *times.get_mut() -= 1;
        // Broj kog više nema ne sme da ostane u mapi.
        if *times.get() == 0 {
            times.remove();
        }
        self.total -= 1;
        true
    }

    pub fn get_random(&mut self) -> i32 {
        let mut k = self.below(self.total);
        // Svaki broj pokriva onoliko vrednosti k koliko ga puta ima.
        for (&val, &times) in &self.count {
            if k < times {
                return val;
            }
            k -= times;
        }
        unreachable!("zbir svih ponavljanja je total")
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
