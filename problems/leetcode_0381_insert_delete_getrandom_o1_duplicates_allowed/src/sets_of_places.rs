//! Niz svih članova, i mapa koja uz svaki broj čuva skup njegovih mesta.
//! Obrisan se zameni poslednjim, a oba skupa se isprave.

use std::collections::hash_map::RandomState;
use std::collections::{HashMap, HashSet};
use std::hash::BuildHasher;

pub struct RandomizedCollection {
    // Svi članovi, i ponovljeni, jedan do drugog, bilo kojim redom.
    values: Vec<i32>,
    // Za svaki broj sva njegova mesta u nizu.
    places: HashMap<i32, HashSet<usize>>,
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
            values: Vec::new(),
            places: HashMap::new(),
            state: seed,
        }
    }

    pub fn insert(&mut self, val: i32) -> bool {
        let spots = self.places.entry(val).or_default();
        // Novi ide na kraj, a to mesto je sadašnja dužina niza.
        spots.insert(self.values.len());
        self.values.push(val);
        spots.len() == 1
    }

    pub fn remove(&mut self, val: i32) -> bool {
        let Some(spots) = self.places.get_mut(&val) else {
            return false;
        };
        // Svejedno je koje mesto; skup ume da da samo „neko“.
        let hole = *spots.iter().next().expect("prazan skup se ne čuva");
        spots.remove(&hole);
        if spots.is_empty() {
            self.places.remove(&val);
        }
        // Poslednji prelazi u rupu, a niz se skrati za jedan.
        self.values.swap_remove(hole);
        // Ako je rupa bila baš na kraju, niko se nije premestio.
        if let Some(moved) = self.values.get(hole) {
            let spots = self.places.get_mut(moved).expect("još je u nizu");
            // Staro mesto premeštenog je sadašnja dužina niza.
            spots.remove(&self.values.len());
            spots.insert(hole);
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
