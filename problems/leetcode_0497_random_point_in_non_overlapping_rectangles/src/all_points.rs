//! Spisak svih tačaka: poziv je jedan slučajan indeks, ali memorija raste
//! sa brojem tačaka, a njih na najvećem ulazu ima 400 miliona.

use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    // Sve cele tačke svih pravougaonika, jedna za drugom.
    points: Vec<[i32; 2]>,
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
        let mut points = Vec::new();
        for rect in rects {
            // Obe ivice pripadaju pravougaoniku, pa ide ..=
            for y in rect[1]..=rect[3] {
                points.extend((rect[0]..=rect[2]).map(|x| [x, y]));
            }
        }
        Self {
            points,
            state: Cell::new(seed),
        }
    }

    pub fn pick(&self) -> Vec<i32> {
        self.point(self.below(self.points.len() as u64)).to_vec()
    }

    /// Tačka sa zadatim rednim brojem.
    pub fn point(&self, ticket: u64) -> [i32; 2] {
        self.points[ticket as usize]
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
