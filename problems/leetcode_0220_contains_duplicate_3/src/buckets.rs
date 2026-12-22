//! Vrednosti su podeljene na kante širine t + 1. Dva broja u istoj kanti su
//! sigurno blizu, a osim nje treba pogledati samo dve susedne.
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};

pub fn contains_nearby_almost_duplicate(nums: Vec<i32>, index_diff: i32, value_diff: i32) -> bool {
    // Mesto u tabeli se računa jednim množenjem, kao u zadatku 217.
    #[derive(Default)]
    struct Mix(u64);
    impl Hasher for Mix {
        fn write_i32(&mut self, x: i32) {
            let product = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);
            self.0 = product ^ (product >> 32);
        }
        fn write(&mut self, _: &[u8]) {
            unreachable!("ključevi su samo i32")
        }
        fn finish(&self) -> u64 {
            self.0
        }
    }

    let k = index_diff as usize;
    let width = value_diff + 1;
    // Deljenje koje zaokružuje naniže i za negativne. Obično `/` ide ka
    // nuli, pa bi kanta oko nule bila skoro dvostruko šira.
    let bucket_of = |x: i32| x.div_euclid(width);
    // Po kanti najviše jedan broj: drugi bi već bio odgovor.
    let size = nums.len().min(k + 1);
    let mut buckets: HashMap<i32, i32, BuildHasherDefault<Mix>> =
        HashMap::with_capacity_and_hasher(size, Default::default());
    for (i, &x) in nums.iter().enumerate() {
        // Broj na razdaljini k + 1 je predaleko, i kanta mu se prazni.
        if i > k {
            buckets.remove(&bucket_of(nums[i - k - 1]));
        }
        let bucket = bucket_of(x);
        // Ista kanta: razlika je najviše t, bez provere.
        if buckets.insert(bucket, x).is_some() {
            return true;
        }
        // Susedna: možda jeste, možda nije, pa se razlika izračuna.
        for side in [bucket - 1, bucket + 1] {
            let near = |y: &i32| x.abs_diff(*y) <= value_diff as u32;
            if buckets.get(&side).is_some_and(near) {
                return true;
            }
        }
    }
    false
}
