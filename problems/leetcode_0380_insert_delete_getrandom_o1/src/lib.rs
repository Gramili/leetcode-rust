//! LeetCode 380: Insert Delete GetRandom O(1).
//! https://leetcode.com/problems/insert-delete-getrandom-o1/
//!
//! Skup celih brojeva sa tri poziva: `insert` i `remove` vraćaju da li se
//! nešto promenilo, a `get_random` vraća člana, svakog sa istom šansom.
//! Vrednosti su bilo koji `i32`, poziva je najviše 200.000, a `get_random`
//! se zove samo kad skup nije prazan.
//!
//! Slučajni brojevi su iz sopstvenog generatora (SplitMix64 i Lemirov
//! postupak), istog kao u `algorithms/reservoir_sampling`.

pub mod hash_set_only;
pub mod list_and_places;
pub mod list_only;

#[derive(Clone, Copy, Debug)]
pub enum Call {
    Insert(i32),
    Remove(i32),
    GetRandom,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Answer {
    Changed(bool),
    Member(i32),
}

pub type Runner = fn(u64, &[Call]) -> Vec<Answer>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |seed: u64, calls: &[Call]| -> Vec<Answer> {
            let mut set = $module::RandomizedSet::with_seed(seed);
            calls
                .iter()
                .map(|&call| match call {
                    Call::Insert(val) => Answer::Changed(set.insert(val)),
                    Call::Remove(val) => Answer::Changed(set.remove(val)),
                    Call::GetRandom => Answer::Member(set.get_random()),
                })
                .collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("hash_set_only", runner!(hash_set_only)),
    ("list_only", runner!(list_only)),
    ("list_and_places", runner!(list_and_places)),
];

#[cfg(test)]
mod tests {
    use super::Call::{GetRandom, Insert, Remove};
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::collections::{BTreeSet, HashMap};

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

    /// `insert` i `remove` moraju tačno da se slože sa skupom, a izvučeni
    /// broj mora da bude njegov član u tom trenutku.
    fn check(seed: u64, calls: &[Call]) {
        for (name, run) in SOLUTIONS {
            let mut model = BTreeSet::new();
            for (i, (&call, answer)) in calls.iter().zip(run(seed, calls)).enumerate() {
                let good = match (call, answer) {
                    (Insert(val), Answer::Changed(said)) => said == model.insert(val),
                    (Remove(val), Answer::Changed(said)) => said == model.remove(&val),
                    (GetRandom, Answer::Member(val)) => model.contains(&val),
                    _ => false,
                };
                assert!(good, "{name}: poziv {i}, {call:?} -> {answer:?}");
            }
        }
    }

    fn members(answers: &[Answer]) -> Vec<i32> {
        let member = |a: &Answer| match a {
            Answer::Member(val) => Some(*val),
            Answer::Changed(_) => None,
        };
        answers.iter().filter_map(member).collect()
    }

    #[test]
    fn leetcode_example() {
        let calls = [
            Insert(1),
            Remove(2),
            Insert(2),
            GetRandom,
            Remove(1),
            Insert(2),
            GetRandom,
        ];
        for seed in 0..50 {
            check(seed, &calls);
        }
    }

    /// Zamka: brisanje baš poslednjeg člana, i brisanje jedinog.
    #[test]
    fn remove_the_last_one() {
        check(
            1,
            &[
                Insert(5),
                Remove(5),
                Remove(5),
                Insert(5),
                GetRandom,
                Insert(5),
            ],
        );
        check(
            2,
            &[
                Insert(1),
                Insert(2),
                Insert(3),
                Remove(3),
                Remove(3),
                Insert(3),
                Remove(2),
                Remove(3),
                GetRandom,
                Remove(1),
            ],
        );
        check(
            3,
            &[
                Insert(i32::MIN),
                Insert(i32::MAX),
                Insert(0),
                Insert(-1),
                Remove(i32::MIN),
                GetRandom,
                Remove(-1),
                GetRandom,
                Remove(i32::MAX),
                GetRandom,
            ],
        );
    }

    /// Primer sa stranice. Isti generator je u `problem.js`, pa animacija i
    /// Rust izvlače iste brojeve. Red u HashSet-u se ne zna unapred.
    #[test]
    fn page_example() {
        let calls = [
            Insert(40),
            Insert(15),
            Insert(72),
            Insert(33),
            Insert(15),
            GetRandom,
            Remove(15),
            GetRandom,
            Remove(72),
            Remove(15),
            GetRandom,
            Insert(8),
            GetRandom,
        ];
        check(4, &calls);
        for run in [SOLUTIONS[1].1, SOLUTIONS[2].1] {
            assert_eq!(members(&run(4, &calls)), [15, 72, 33, 33]);
        }
    }

    #[test]
    fn random() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for round in 0..6_000 {
            let kinds = [1, 2, 6, 40][round % 4];
            let mut model = BTreeSet::new();
            let calls: Vec<Call> = (0..below(80))
                .map(|_| {
                    let val = below(kinds) as i32 - kinds as i32 / 2;
                    match below(3) {
                        0 => {
                            model.remove(&val);
                            Remove(val)
                        }
                        1 if !model.is_empty() => GetRandom,
                        _ => {
                            model.insert(val);
                            Insert(val)
                        }
                    }
                })
                .collect();
            check(round as u64, &calls);
        }
    }

    /// Hi-kvadrat: zbir (dobijeno - očekivano)² / očekivano, za n ishoda.
    fn chi_square(drawn: &[i32], members: usize) -> f64 {
        let mut count: HashMap<i32, f64> = HashMap::new();
        for &val in drawn {
            *count.entry(val).or_default() += 1.0;
        }
        assert_eq!(count.len(), members, "neko nikad nije izvučen");
        let expected = drawn.len() as f64 / members as f64;
        count
            .values()
            .map(|c| (c - expected).powi(2) / expected)
            .sum()
    }

    /// Posle brisanja sa početka, iz sredine i sa kraja svih osam preostalih
    /// ima istu šansu. Za osam ishoda ravnomeran izbor pređe 24,3 jednom u
    /// hiljadu; seme je stalno, pa test uvek daje isto.
    #[test]
    fn uniform_after_removals() {
        let mut calls: Vec<Call> = (0..12).map(Insert).collect();
        calls.extend([0, 5, 11, 7].map(Remove));
        calls.extend(std::iter::repeat_n(GetRandom, 80_000));
        for (name, run) in SOLUTIONS {
            let score = chi_square(&members(&run(2_024, &calls)), 8);
            assert!(score < 24.3, "{name}: {score}");
        }
    }

    /// Ista provera hvata pogrešno pravilo: obrisani ostavi rupu, a ko
    /// pogodi rupu uzme prvog desno od nje.
    #[test]
    fn holes_fail_the_same_check() {
        let slots = [
            None,
            Some(1),
            Some(2),
            None,
            None,
            Some(5),
            Some(6),
            Some(7),
        ];
        let mut calls: Vec<Call> = (0..8).map(Insert).collect();
        calls.extend(std::iter::repeat_n(GetRandom, 50_000));
        // Ravnomerna mesta 0..8 dolaze od ispravnog rešenja.
        let places = members(&SOLUTIONS[2].1(7, &calls));
        let drawn: Vec<i32> = places
            .iter()
            .filter_map(|&k| (0..8).find_map(|d| slots[(k as usize + d) % 8]))
            .collect();
        assert!(chi_square(&drawn, 5) > 1_000.0);
    }

    #[test]
    fn new_is_seeded_differently() {
        let draw = || {
            let mut set = list_and_places::RandomizedSet::new();
            (0..1_000).for_each(|val| assert!(set.insert(val)));
            (0..20).map(|_| set.get_random()).collect::<Vec<i32>>()
        };
        assert_ne!(draw(), draw());
    }

    /// Najviše što zadatak dozvoljava, 200.000 poziva. Spora rešenja su
    /// proverena na manjem delu.
    #[test]
    fn largest() {
        let half = 100_000;
        let mut set = list_and_places::RandomizedSet::with_seed(1);
        assert!((0..half).all(|val| set.insert(val)));
        // Brisanje slučajnim redom do praznog skupa.
        for left in (1..=half).rev() {
            let val = set.get_random();
            assert!(set.remove(val), "ostalo {left}");
        }
        assert!(!set.remove(0));
        let calls: Vec<Call> = (0..3_000)
            .map(Insert)
            .chain((0..1_000).map(|_| GetRandom))
            .chain((0..3_000).rev().map(Remove))
            .collect();
        check(9, &calls);
    }

    /// Koliko bajtova drži skup od 100.000 članova. Brojke su na stranici.
    #[test]
    fn memory_of_100_000() {
        macro_rules! held {
            ($module:ident) => {{
                let before = LIVE.get();
                let mut set = $module::RandomizedSet::with_seed(1);
                for val in 0..100_000 {
                    set.insert(val);
                }
                LIVE.get() - before
            }};
        }
        assert_eq!(held!(hash_set_only), 655_376);
        assert_eq!(held!(list_and_places), 2_752_528);
        // Sam niz raste udvostručavanjem, do 131.072 mesta.
        let before = LIVE.get();
        let mut values: Vec<i32> = Vec::new();
        for val in 0..100_000 {
            values.push(val);
        }
        assert_eq!(LIVE.get() - before, 524_288);
    }
}
