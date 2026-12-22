//! Za svaku vrednost pamti samo mesto gde je poslednji put viđena.
use std::collections::HashMap;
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

    let mut last: HashMap<i32, i32, BuildHasherDefault<Mix>> =
        HashMap::with_capacity_and_hasher(nums.len(), Default::default());
    // Mesto se broji u i32, kao i k: tabela je upola manja nego sa usize.
    (0..).zip(nums).any(|(i, x)| {
        // insert upisuje novo mesto i vraća staro. Staro više ne treba:
        // svakom sledećem broju je novo bliže.
        last.insert(x, i).is_some_and(|before| i - before <= k)
    })
}
