//! Dve polovine: zbirovi prva dva niza u tabeli, a druga dva je pitaju.
//! Vreme O(n²) u proseku, dodatna memorija O(n²).

use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};

pub fn four_sum_count(nums1: Vec<i32>, nums2: Vec<i32>, nums3: Vec<i32>, nums4: Vec<i32>) -> i32 {
    /// Heš jednog broja: množenje, pa gornja polovina siđe u donju.
    #[derive(Default)]
    struct Mix(u64);
    impl Hasher for Mix {
        fn write_i32(&mut self, sum: i32) {
            let product = (sum as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);
            self.0 = product ^ (product >> 32);
        }
        fn write(&mut self, _: &[u8]) {
            unreachable!("ključevi su samo i32")
        }
        fn finish(&self) -> u64 {
            self.0
        }
    }

    // Za svaki zbir a + b: koliko parova mesta ga daje.
    // Zbirova je najviše n², pa se mesto uzme odmah i tabela ne raste.
    type Pairs = HashMap<i32, i32, BuildHasherDefault<Mix>>;
    let most = nums1.len() * nums2.len();
    let mut pairs = Pairs::with_capacity_and_hasher(most, Default::default());
    for a in &nums1 {
        for b in &nums2 {
            *pairs.entry(a + b).or_insert(0) += 1;
        }
    }

    let mut count = 0;
    for c in &nums3 {
        for d in &nums4 {
            // Svaki par (c, d) ide uz sve parove čiji je zbir suprotan.
            count += pairs.get(&-(c + d)).unwrap_or(&0);
        }
    }
    count
}
