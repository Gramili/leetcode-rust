//! Isti skup, ali se mesto u tabeli računa jednim množenjem, a tabela se
//! odmah napravi dovoljno velika.
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};

pub fn contains_duplicate(nums: Vec<i32>) -> bool {
    #[derive(Default)]
    struct Mix(u64);
    impl Hasher for Mix {
        fn write_i32(&mut self, x: i32) {
            // Množenje neparnim brojem meša bitove samo naviše, a tabela
            // bira mesto po najnižim. Zato se gornja polovina spusti dole.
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

    // Više od n vrednosti ne može da uđe, pa se tabela nikad ne širi.
    let mut seen: HashSet<i32, BuildHasherDefault<Mix>> =
        HashSet::with_capacity_and_hasher(nums.len(), Default::default());
    nums.into_iter().any(|x| !seen.insert(x))
}
