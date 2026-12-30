//! Reservoir sampling sa jednim mestom: i-ti čvor zameni sačuvanog sa
//! šansom 1/i. Dužina ne mora da se zna: O(n) vremena, O(1) memorije.

use leetcode_types::ListNode;
use std::cell::Cell;
use std::collections::hash_map::RandomState;
use std::hash::BuildHasher;

pub struct Solution {
    head: Option<Box<ListNode>>,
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
        Self {
            head,
            state: Cell::new(seed),
        }
    }

    pub fn get_random(&self) -> i32 {
        let first = self.head.as_ref().expect("lista nije prazna");
        let mut kept = first.val;
        // Koliko je čvorova viđeno, zajedno sa trenutnim.
        let mut seen = 1;
        let mut rest = &first.next;
        while let Some(node) = rest {
            seen += 1;
            // Nula je jedna od seen mogućnosti, dakle šansa 1/seen.
            if self.below(seen) == 0 {
                kept = node.val;
            }
            rest = &node.next;
        }
        kept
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
