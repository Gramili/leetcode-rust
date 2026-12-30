//! LeetCode 398: Random Pick Index.
//! https://leetcode.com/problems/random-pick-index/
//!
//! Klasa dobije niz u kome se brojevi ponavljaju. `pick(target)` vraća
//! slučajno mesto na kome je target, svako sa istom šansom. Brojeva je od
//! 1 do 20.000, bilo koji i32, target sigurno postoji, a poziva je najviše
//! 10.000.

pub mod count_then_scan;
pub mod map_of_places;
pub mod reservoir;
pub mod sorted_places;

/// Seme, niz i traženi brojevi; vraća izvučena mesta.
pub type Runner = fn(u64, &[i32], &[i32]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |seed, nums, targets| {
            let picker = $module::Solution::with_seed(nums.to_vec(), seed);
            targets.iter().map(|&t| picker.pick(t)).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("reservoir", runner!(reservoir)),
    ("count_then_scan", runner!(count_then_scan)),
    ("sorted_places", runner!(sorted_places)),
    ("map_of_places", runner!(map_of_places)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local! {
        /// Koliko bajtova trenutno drži ova nit. Testovi rade uporedo, pa
        /// svaki broji samo svoje.
        static LIVE: Cell<isize> = const { Cell::new(0) };
    }

    struct Counting;

    // SAFETY: sve radi System, a ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = LIVE.try_with(|live| live.set(live.get() + layout.size() as isize));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, block: *mut u8, layout: Layout) {
            let _ = LIVE.try_with(|live| live.set(live.get() - layout.size() as isize));
            unsafe { System.dealloc(block, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % n
        }
    }

    /// Svako izvučeno mesto mora da nosi traženi broj.
    fn check(seed: u64, nums: &[i32], targets: &[i32]) {
        for (name, run) in SOLUTIONS {
            let got = run(seed, nums, targets);
            assert_eq!(got.len(), targets.len(), "{name}");
            for (&place, &target) in got.iter().zip(targets) {
                assert_eq!(nums[place as usize], target, "{name}");
            }
        }
    }

    #[test]
    fn leetcode_example() {
        for seed in 0..100 {
            check(seed, &[1, 2, 3, 3, 3], &[3, 1, 3]);
        }
    }

    #[test]
    fn single_and_extremes() {
        for (name, run) in SOLUTIONS {
            assert_eq!(run(1, &[7], &[7, 7, 7]), [0, 0, 0], "{name}");
            let nums = [i32::MAX, 0, i32::MIN];
            let got = run(1, &nums, &[i32::MIN, i32::MAX, 0]);
            assert_eq!(got, [2, 0, 1], "{name}");
        }
    }

    /// Primer sa stranice; isti generator je u `problem.js`.
    #[test]
    fn page_example() {
        let nums = [4, 7, 7, 2, 7, 4, 9, 7];
        let same = [1, 5, 6];
        for ((name, run), want) in SOLUTIONS.into_iter().zip([[7, 0, 6], same, same, same]) {
            assert_eq!(run(3, &nums, &[7, 4, 9]), want, "{name}");
        }
    }

    /// Od istog semena tri rešenja izaberu isto pojavljivanje, jer im je
    /// jedino bacanje isto, a mesta su im u istom redosledu.
    #[test]
    fn one_throw_solutions_agree() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..2_000 {
            let kinds = 1 + random.below(12) as i32;
            let nums: Vec<i32> = (0..1 + random.below(60))
                .map(|_| random.below(kinds as usize) as i32 - kinds / 2)
                .collect();
            let targets: Vec<i32> = (0..20).map(|_| nums[random.below(nums.len())]).collect();
            check(round, &nums, &targets);
            let want = SOLUTIONS[1].1(round, &nums, &targets);
            for (name, run) in &SOLUTIONS[2..] {
                assert_eq!(run(round, &nums, &targets), want, "{name}");
            }
        }
    }

    /// Hi-kvadrat: za osam ishoda ravnomeran izbor pređe 24,3 jednom u
    /// hiljadu. Seme je stalno, pa test uvek daje isto.
    #[test]
    fn every_place_is_equally_likely() {
        // Broj 5 je na osam mesta, između drugih brojeva.
        let nums: Vec<i32> = (0..24).map(|i| if i % 3 == 1 { 5 } else { i }).collect();
        let nums: Vec<i32> = nums
            .iter()
            .enumerate()
            .map(|(i, &v)| if i == 5 { 50 } else { v })
            .collect();
        for (name, run) in SOLUTIONS {
            let mut count = [0; 24];
            for place in run(2_024, &nums, &[5; 80_000]) {
                count[place as usize] += 1;
            }
            let mut score = 0.0;
            for (i, &times) in count.iter().enumerate() {
                if nums[i] == 5 {
                    score += (f64::from(times) - 10_000.0).powi(2) / 10_000.0;
                } else {
                    assert_eq!(times, 0, "{name}: {i}");
                }
            }
            assert!(score < 24.3, "{name}: {score}");
        }
    }

    /// Zamka sa stranice: slučajno mesto, pa prvi traženi od njega. Mesto
    /// iza duže rupe dobija veću šansu, ovde prebrojano nabrajanjem.
    #[test]
    fn next_match_is_not_fair() {
        let nums = [4, 7, 7, 2, 7, 4, 9, 7];
        let mut count = [0; 8];
        for start in 0..nums.len() {
            let place = (0..8)
                .map(|k| (start + k) % 8)
                .find(|&i| nums[i] == 7)
                .unwrap();
            count[place] += 1;
        }
        assert_eq!(count, [0, 2, 1, 0, 2, 0, 0, 3]);
    }

    #[test]
    fn new_is_seeded_differently() {
        let draw = || {
            let picker = map_of_places::Solution::new(vec![1; 1_000]);
            (0..20).map(|_| picker.pick(1)).collect::<Vec<i32>>()
        };
        assert_ne!(draw(), draw());
    }

    /// Najduži niz i najviše poziva, za sva rešenja.
    #[test]
    fn largest() {
        let mut random = Random(7);
        for kinds in [1, 10, 20_000, 1 << 32] {
            let nums: Vec<i32> = (0..20_000)
                .map(|_| (random.below(kinds) as i64 + i64::from(i32::MIN)) as i32)
                .collect();
            let targets: Vec<i32> = (0..10_000).map(|_| nums[random.below(20_000)]).collect();
            // Prva dva čitaju ceo niz u svakom pozivu, pa ih je tu manje.
            for ((name, run), calls) in SOLUTIONS.into_iter().zip([100, 300, 10_000, 10_000]) {
                let got = run(1, &nums, &targets[..calls]);
                assert!(
                    got.iter()
                        .zip(&targets)
                        .all(|(&i, &t)| nums[i as usize] == t),
                    "{name}"
                );
            }
        }
    }

    /// Koliko bajtova ostaje posle `new` za 20.000 brojeva: kad su svi
    /// različiti, i kad ih je samo deset.
    #[test]
    fn memory_of_20_000() {
        macro_rules! held {
            ($module:ident, $kinds:expr) => {{
                let nums: Vec<i32> = (0..20_000).map(|i| i % $kinds).collect();
                let before = LIVE.get() - 80_000;
                let kept = $module::Solution::with_seed(nums, 1);
                let held = LIVE.get() - before;
                assert_eq!(kept.pick(3) % $kinds, 3);
                held
            }};
        }
        assert_eq!(held!(reservoir, 20_000), 80_000);
        assert_eq!(held!(count_then_scan, 20_000), 80_000);
        assert_eq!(held!(sorted_places, 20_000), 160_000);
        assert_eq!(held!(sorted_places, 10), 160_000);
        // Spisak za svaki broj zauzme bar četiri mesta, i još 24 bajta.
        let rare = held!(map_of_places, 20_000);
        assert!((1_390_000..1_410_000).contains(&rare), "{rare}");
        let many = held!(map_of_places, 10);
        assert!((80_000..90_000).contains(&many), "{many}");
    }
}
