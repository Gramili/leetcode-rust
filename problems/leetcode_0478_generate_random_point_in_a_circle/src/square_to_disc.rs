//! Ceo kvadrat se prevede u krug: kvadratni prsten u okrugli iste površine.
//! Uvek tačno dva slučajna broja, bez korena i bez odbacivanja.

use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::f64::consts::{FRAC_PI_2, FRAC_PI_4};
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
        self.place(self.unit(), self.unit())
    }

    /// Dva broja od 0 do 1 daju tačku kruga.
    pub fn place(&self, u: f64, v: f64) -> Vec<f64> {
        let (a, b) = (2.0 * u - 1.0, 2.0 * v - 1.0);
        // Veća koordinata kaže na kom je kvadratnom prstenu tačka, a
        // odnos manje i veće gde je na njegovoj stranici.
        let (distance, angle) = if a.abs() > b.abs() {
            // Leva ili desna stranica: četvrtina kruga oko ose x.
            (a, FRAC_PI_4 * (b / a))
        } else if b != 0.0 {
            // Gornja ili donja: četvrtina oko ose y.
            (b, FRAC_PI_2 - FRAC_PI_4 * (a / b))
        } else {
            // Obe su nula, i odnosa nema: to je centar.
            (0.0, 0.0)
        };
        // Negativna udaljenost znači suprotan pravac, što je i potrebno.
        let (sin, cos) = angle.sin_cos();
        vec![
            self.x_center + self.radius * distance * cos,
            self.y_center + self.radius * distance * sin,
        ]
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
