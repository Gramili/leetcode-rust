//! Niz svih članova, a uz svaki broj običan spisak mesta. Član u nizu
//! pamti i gde je u tom spisku, pa se ništa ne traži: sve je O(1).

use std::collections::HashMap;
use std::collections::hash_map::{Entry, RandomState};
use std::hash::BuildHasher;

pub struct RandomizedCollection {
    // Broj, i redni broj njegovog mesta u spisku places[broj].
    values: Vec<(i32, usize)>,
    // Za svaki broj sva njegova mesta u nizu, bilo kojim redom.
    places: HashMap<i32, Vec<usize>>,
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
        // Oba upisa idu na kraj, i svaki pamti gde je onaj drugi.
        spots.push(self.values.len());
        self.values.push((val, spots.len() - 1));
        spots.len() == 1
    }

    pub fn remove(&mut self, val: i32) -> bool {
        let Entry::Occupied(mut spots) = self.places.entry(val) else {
            return false;
        };
        // Uzima se poslednje mesto sa spiska, pa u njemu nema rupe.
        let hole = spots.get_mut().pop().expect("prazan se ne čuva");
        if spots.get().is_empty() {
            spots.remove();
        }
        // Poslednji član prelazi u rupu, a niz se skrati za jedan.
        self.values.swap_remove(hole);
        // Ako je rupa bila baš na kraju, niko se nije premestio.
        if let Some(&(moved, slot)) = self.values.get(hole) {
            // Premešteni sam kaže koji red spiska treba ispraviti.
            let spots = self.places.get_mut(&moved).expect("još je u nizu");
            spots[slot] = hole;
        }
        true
    }

    pub fn get_random(&mut self) -> i32 {
        let k = self.below(self.values.len());
        self.values[k].0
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
