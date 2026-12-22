//! U skupu je samo poslednjih k brojeva. Ko je unutra, sigurno je blizu.
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};

pub fn contains_nearby_duplicate(nums: Vec<i32>, k: i32) -> bool {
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

    let k = k as usize;
    // U prozoru je najviše k + 1 broj. Dvaput toliko mesta, jer brisanje
    // ostavlja tragove, a puna tabela bi se zbog njih stalno sređivala.
    let size = nums.len().min(2 * (k + 1));
    let mut window: HashSet<i32, BuildHasherDefault<Mix>> =
        HashSet::with_capacity_and_hasher(size, Default::default());
    for (i, &x) in nums.iter().enumerate() {
        // Broj na razdaljini k + 1 više ne sme da se nađe.
        if i > k {
            window.remove(&nums[i - k - 1]);
        }
        // insert vraća false kad je ista vrednost već u prozoru.
        if !window.insert(x) {
            return true;
        }
    }
    false
}
