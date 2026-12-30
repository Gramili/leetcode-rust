//! Prefiksni zbirovi broja tačaka i binarna pretraga: jedan slučajan broj
//! bira i pravougaonik i tačku u njemu, O(log n) po pozivu.

use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    rects: Vec<Vec<i32>>,
    // Koliko je tačaka u svim pravougaonicima ispred ovog.
    before: Vec<u64>,
    total: u64,
    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.
    state: Cell<u64>,
}

impl Solution {
    pub fn new(rects: Vec<Vec<i32>>) -> Self {
        // RandomState dobija slučajne ključeve od sistema, pa je i heš
        // bilo čega slučajan: seme bez spoljnog paketa.
        Self::with_seed(rects, RandomState::new().hash_one(0))
    }

    /// Isto seme daje iste izbore; za testove i animaciju.
    pub fn with_seed(rects: Vec<Vec<i32>>, seed: u64) -> Self {
        let mut before = Vec::with_capacity(rects.len());
        let mut total = 0;
        for rect in &rects {
            before.push(total);
            total += points_in(rect);
        }
        Self {
            rects,
            before,
            total,
            state: Cell::new(seed),
        }
    }

    pub fn pick(&self) -> Vec<i32> {
        self.point(self.below(self.total))
    }

    /// Tačka sa zadatim rednim brojem među svim tačkama.
    pub fn point(&self, ticket: u64) -> Vec<i32> {
        // Poslednji pravougaonik koji ne počinje iza broja ticket.
        // Prvi počinje od nule, pa bar jedan uvek postoji.
        let i = self.before.partition_point(|&b| b <= ticket) - 1;
        // Ono što preostane je redni broj unutar pravougaonika.
        point_at(&self.rects[i], ticket - self.before[i])
    }

    /// Slučajan broj od 0 do n - 1, svaki sa istom šansom.
    fn below(&self, n: u64) -> u64 {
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
                return (wide >> 64) as u64;
            }
        }
    }
}

/// Broj celih tačaka, sa sve četiri ivice; zato + 1 u oba pravca.
fn points_in(rect: &[i32]) -> u64 {
    let [a, b, x, y] = rect[..] else {
        unreachable!("svaki pravougaonik ima četiri broja")
    };
    (x - a + 1) as u64 * (y - b + 1) as u64
}

/// Tačka sa rednim brojem index: red po red, od donjeg levog ugla.
fn point_at(rect: &[i32], index: u64) -> Vec<i32> {
    let width = rect[2] - rect[0] + 1;
    let index = index as i32;
    vec![rect[0] + index % width, rect[1] + index / width]
}
