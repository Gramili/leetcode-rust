//! Alias method: svaki pravougaonik dobije stubac iste visine, a u stupcu su
//! najviše dva pravougaonika. Priprema je O(n), a poziv O(1).

use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

struct Column {
    // Donji deo stupca, visine own, pripada pravougaoniku stupca.
    own: u64,
    // Ostatak pripada drugom, i to njegovim delićima počev od from.
    other: usize,
    from: u64,
}

pub struct Solution {
    rects: Vec<Vec<i32>>,
    columns: Vec<Column>,
    // Visina svakog stupca: broj svih tačaka.
    height: u64,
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
        let n = rects.len() as u64;
        // Svaka tačka se računa kao n delića. Tada ih je ukupno
        // n * height, tačno za n stubaca, i ništa se ne zaokružuje.
        let mut left: Vec<u64> = rects.iter().map(|r| n * points_in(r)).collect();
        let height = left.iter().sum::<u64>() / n;
        // Na početku je svaki stubac ceo svoj.
        let mut columns: Vec<Column> = (0..rects.len())
            .map(|i| Column {
                own: height,
                other: i,
                from: 0,
            })
            .collect();

        // Oni kojima delića fali za pun stubac, i oni kojima ne fali.
        let (mut small, mut large): (Vec<usize>, Vec<usize>) =
            (0..rects.len()).partition(|&i| left[i] < height);
        while let Some(i) = small.pop() {
            // Prosek je baš height: dok nekom fali, neko ima dovoljno.
            let rich = *large.last().expect("neko ima bar prosek");
            left[rich] -= height - left[i];
            columns[i] = Column {
                own: left[i],
                other: rich,
                from: left[rich],
            };
            // Ko je dao previše, sada je i sam među onima kojima fali.
            if left[rich] < height {
                large.pop();
                small.push(rich);
            }
        }
        Self {
            rects,
            columns,
            height,
            state: Cell::new(seed),
        }
    }

    pub fn pick(&self) -> Vec<i32> {
        let (column, level) = self.column_and_level();
        self.point(column, level)
    }

    /// Tačka kojoj pripada delić na visini level u zadatom stupcu.
    pub fn point(&self, column: usize, level: u64) -> Vec<i32> {
        let part = &self.columns[column];
        let (rect, part) = if level < part.own {
            (column, level)
        } else {
            (part.other, level - part.own + part.from)
        };
        // Svakih n uzastopnih delića je jedna tačka.
        point_at(&self.rects[rect], part / self.columns.len() as u64)
    }

    /// Slučajan delić, svaki sa istom šansom, iz jednog slučajnog broja.
    fn column_and_level(&self) -> (usize, u64) {
        let n = self.columns.len() as u64;
        let all = n * self.height;
        loop {
            // SplitMix64: brojač sa stalnim korakom, pa tri mešanja.
            let mut z = self.state.get().wrapping_add(0x9E37_79B9_7F4A_7C15);
            self.state.set(z);
            z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            z ^= z >> 31;
            // z je razlomak od 0 do 1, u delovima od 2^64. Puta n: ceo deo
            // je stupac, a ostatak je opet razlomak, za visinu.
            let wide = z as u128 * n as u128;
            let column = (wide >> 64) as usize;
            let wide = wide as u64 as u128 * self.height as u128;
            let low = wide as u64;
            // Višak koji ne može ravno da se podeli baca se ponovo.
            if low >= all || low >= all.wrapping_neg() % all {
                return (column, (wide >> 64) as u64);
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
