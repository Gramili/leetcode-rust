//! Vrednosti se jednom prepišu u niz, a čvorovi se usput oslobode. Svako
//! izvlačenje je jedan slučajan broj i jedno čitanje: O(1).

use leetcode_types::ListNode;
use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    // Vrednosti svih čvorova, redom.
    values: Vec<i32>,
    // Stanje generatora; Cell, jer pozivi dobijaju samo &self.
    state: Cell<u64>,
}

impl Solution {
    pub fn new(head: Option<Box<ListNode>>) -> Self {
        // RandomState dobija slučajne ključeve od sistema, pa je i heš
        // bilo čega slučajan: seme bez spoljnog paketa.
        Self::with_seed(head, RandomState::new().hash_one(0))
    }

    /// Isto seme daje iste izbore; za testove i animaciju.
    pub fn with_seed(head: Option<Box<ListNode>>, seed: u64) -> Self {
        let mut values = Vec::new();
        let mut rest = head;
        while let Some(node) = rest {
            values.push(node.val);
            // Čvor se ovde raspada, pa lista ne ostaje u memoriji.
            rest = node.next;
        }
        Self {
            values,
            state: Cell::new(seed),
        }
    }

    pub fn get_random(&self) -> i32 {
        let k = self.below(self.values.len());
        self.values[k]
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
