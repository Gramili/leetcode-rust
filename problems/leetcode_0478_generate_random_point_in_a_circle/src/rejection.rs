//! Tačka iz kvadrata oko kruga; ako je van kruga, bira se nova.
//! Očekivano 4/π, oko 1,27 pokušaja; gornje granice nema.

use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    radius: f64,
    x_center: f64,
    y_center: f64,
    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.
    state: Cell<u64>,
}

impl Solution {
    pub fn new(radius: f64, x_center: f64, y_center: f64) -> Self {
        // RandomState dobija slučajne ključeve od sistema, pa je i heš
        // bilo čega slučajan: seme bez spoljnog paketa.
        let seed = RandomState::new().hash_one(0);
        Self::with_seed(radius, x_center, y_center, seed)
    }

    /// Isto seme daje iste tačke; za testove i animaciju.
    pub fn with_seed(radius: f64, x_center: f64, y_center: f64, seed: u64) -> Self {
        Self {
            radius,
            x_center,
            y_center,
            state: Cell::new(seed),
        }
    }

    pub fn rand_point(&self) -> Vec<f64> {
        loop {
            // Pokušaj koji ne uspe ne ostavlja trag; sledeći je nov.
            if let Some(point) = self.place(self.unit(), self.unit()) {
                return point;
            }
        }
    }

    /// Dva broja od 0 do 1 daju tačku, ili ništa kad je van kruga.
    pub fn place(&self, u: f64, v: f64) -> Option<Vec<f64>> {
        // Kvadrat od -1 do 1: krug poluprečnika 1 ga dodiruje iznutra.
        let (x, y) = (2.0 * u - 1.0, 2.0 * v - 1.0);
        // Kvadrat udaljenosti od centra; koren za poređenje sa 1 ne treba.
        if x * x + y * y > 1.0 {
            return None;
        }
        // Rastezanje i pomeranje važe isto za sve tačke.
        Some(vec![
            self.x_center + self.radius * x,
            self.y_center + self.radius * y,
        ])
    }

    /// Slučajan broj od 0 do 1; jedinica nikad ne padne.
    fn unit(&self) -> f64 {
        // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.
        let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);
        self.state.set(z);
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^= z >> 31;
        // 53 bita staju u f64 tačno; množenje samo pomera zarez.
        (z >> 11) as f64 / (1_u64 << 53) as f64
    }
}
