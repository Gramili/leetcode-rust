//! LeetCode 381: Insert Delete GetRandom O(1) - Duplicates allowed.
//! https://leetcode.com/problems/insert-delete-getrandom-o1-duplicates-allowed/
//!
//! Kao zadatak 380, ali isti broj sme da bude unutra više puta. `insert`
//! vraća da li je broj do tada bio odsutan, `remove` izbacuje jedan
//! primerak, a `get_random` vraća broj sa šansom srazmernom broju njegovih
//! primeraka. Vrednosti su bilo koji `i32`, poziva je najviše 200.000, a
//! `get_random` se zove samo kad ima članova.

pub mod back_links;
pub mod counts;
pub mod list_only;
pub mod sets_of_places;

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
            let mut all = $module::RandomizedCollection::with_seed(seed);
            calls
                .iter()
                .map(|&call| match call {
                    Call::Insert(val) => Answer::Changed(all.insert(val)),
                    Call::Remove(val) => Answer::Changed(all.remove(val)),
                    Call::GetRandom => Answer::Member(all.get_random()),
                })
                .collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("list_only", runner!(list_only)),
    ("counts", runner!(counts)),
    ("sets_of_places", runner!(sets_of_places)),
    ("back_links", runner!(back_links)),
];

#[cfg(test)]
mod tests {
    use super::Call::{GetRandom, Insert, Remove};
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::collections::{BTreeMap, HashMap, HashSet};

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

    /// Prost uzor: broj i koliko ga puta ima.
    #[derive(Default)]
    struct Model(BTreeMap<i32, usize>);

    impl Model {
        fn insert(&mut self, val: i32) -> bool {
            let times = self.0.entry(val).or_default();
            *times += 1;
            *times == 1
        }
        fn remove(&mut self, val: i32) -> bool {
            let Some(times) = self.0.get_mut(&val) else {
                return false;
            };
            *times -= 1;
            if *times == 0 {
                self.0.remove(&val);
            }
            true
        }
    }

    /// `insert` i `remove` moraju tačno da se slože sa uzorom, a izvučeni
    /// broj mora da bude unutra u tom trenutku.
    fn check(seed: u64, calls: &[Call]) {
        for (name, run) in SOLUTIONS {
            let mut model = Model::default();
            for (i, (&call, answer)) in calls.iter().zip(run(seed, calls)).enumerate() {
                let good = match (call, answer) {
                    (Insert(val), Answer::Changed(said)) => said == model.insert(val),
                    (Remove(val), Answer::Changed(said)) => said == model.remove(val),
                    (GetRandom, Answer::Member(val)) => model.0.contains_key(&val),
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
            Insert(1),
            Insert(2),
            GetRandom,
            Remove(1),
            GetRandom,
        ];
        for seed in 0..50 {
            check(seed, &calls);
        }
    }

    /// Zamke: obrisan broj jednak poslednjem, brisanje baš poslednjeg mesta,
    /// i brisanje do kraja pa ponovo.
    #[test]
    fn removed_equals_last() {
        check(1, &[Insert(5), Remove(5), Remove(5), Insert(5), GetRandom]);
        check(
            2,
            &[
                Insert(8),
                Insert(5),
                Insert(8),
                Remove(8),
                Remove(8),
                Remove(8),
                GetRandom,
                Insert(8),
                Remove(5),
                GetRandom,
                Remove(8),
                Insert(8),
            ],
        );
        check(
            3,
            &[
                Insert(i32::MIN),
                Insert(i32::MAX),
                Insert(i32::MIN),
                Remove(i32::MAX),
                GetRandom,
                Remove(i32::MIN),
                GetRandom,
                Remove(i32::MIN),
                Remove(i32::MIN),
            ],
        );
    }

    /// Svaki niz od najviše osam poziva insert i remove nad dva broja.
    #[test]
    fn all_short_sequences() {
        let kinds = [Insert(1), Insert(2), Remove(1), Remove(2)];
        for len in 1..=8u32 {
            for code in 0..4usize.pow(len) {
                let calls: Vec<Call> = (0..len).map(|i| kinds[code / 4usize.pow(i) % 4]).collect();
                check(0, &calls);
            }
        }
    }

    /// Primer sa stranice. Isti generator je u `problem.js`, pa animacija i
    /// Rust izvlače iste brojeve. Red u HashMap-u i HashSet-u se ne zna.
    #[test]
    fn page_example() {
        let calls = PAGE;
        check(4, &calls);
        for run in [SOLUTIONS[0].1, SOLUTIONS[3].1] {
            assert_eq!(members(&run(4, &calls)), [40, 72, 8]);
        }
    }

    const PAGE: [Call; 13] = [
        Insert(15),
        Insert(40),
        Insert(72),
        Insert(40),
        GetRandom,
        Remove(15),
        GetRandom,
        Remove(72),
        Remove(40),
        Remove(15),
        Insert(40),
        Insert(8),
        GetRandom,
    ];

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
            let mut model = Model::default();
            let calls: Vec<Call> = (0..below(120))
                .map(|_| {
                    let val = below(kinds) as i32 - kinds as i32 / 2;
                    match below(5) {
                        0 | 1 => {
                            model.remove(val);
                            Remove(val)
                        }
                        2 if !model.0.is_empty() => GetRandom,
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

    /// Šansa je srazmerna broju primeraka. Posle brisanja ostaju: 1 jednom,
    /// 2 dvaput, 3 triput i 4 četiri puta. Hi-kvadrat za četiri ishoda pređe
    /// 16,3 jednom u hiljadu; seme je stalno, pa test uvek daje isto.
    #[test]
    fn chance_follows_the_number_of_copies() {
        let mut calls = Vec::new();
        for round in 0..5 {
            calls.extend((1..=4).map(Insert));
            calls.push(Insert(9 + round % 2));
        }
        for (val, times) in [(1, 4), (2, 3), (3, 2), (4, 1), (9, 3), (10, 2)] {
            calls.extend((0..times).map(|_| Remove(val)));
        }
        calls.extend(std::iter::repeat_n(GetRandom, 100_000));
        for (name, run) in SOLUTIONS {
            let mut count: HashMap<i32, f64> = HashMap::new();
            for val in members(&run(2_024, &calls)) {
                *count.entry(val).or_default() += 1.0;
            }
            assert_eq!(count.len(), 4, "{name}");
            let score: f64 = (1..=4)
                .map(|val| {
                    let expected = 10_000.0 * f64::from(val);
                    (count[&val] - expected).powi(2) / expected
                })
                .sum();
            assert!(score < 16.3, "{name}: {score}");
        }
    }

    /// Pogrešan redosled sa stranice: prvo upis novog mesta, a posle brisanje
    /// starog je u redu; obrnuto ostavlja mesto koje ne postoji.
    #[test]
    fn wrong_order_leaves_a_ghost_place() {
        // Niz je [8, 5, 8], a briše se osmica sa mesta 2, dakle poslednja.
        let (hole, last) = (2, 2);
        let mut wrong = HashSet::from([0, 2]);
        wrong.remove(&hole);
        wrong.remove(&last);
        wrong.insert(hole);
        assert_eq!(wrong, HashSet::from([0, 2]));
        let mut right = HashSet::from([0, 2]);
        right.remove(&hole);
        right.insert(hole);
        right.remove(&last);
        assert_eq!(right, HashSet::from([0]));
    }

    #[test]
    fn new_is_seeded_differently() {
        let draw = || {
            let mut all = back_links::RandomizedCollection::new();
            (0..1_000).for_each(|val| assert!(all.insert(val)));
            (0..20).map(|_| all.get_random()).collect::<Vec<i32>>()
        };
        assert_ne!(draw(), draw());
    }

    /// Najviše što zadatak dozvoljava, 200.000 poziva: svi isti, i svi
    /// različiti. Spora rešenja su proverena na manjem delu.
    #[test]
    fn largest() {
        let half = 100_000;
        for kinds in [1, 10, half] {
            let mut all = back_links::RandomizedCollection::with_seed(1);
            for i in 0..half {
                assert_eq!(all.insert(i % kinds), i < kinds);
            }
            for left in (1..=half).rev() {
                let val = all.get_random();
                assert!(all.remove(val), "ostalo {left}");
            }
            assert!(!all.remove(0));
        }
        for kinds in [1, 10, 2_000] {
            let calls: Vec<Call> = (0..2_000)
                .map(|i| Insert(i % kinds))
                .chain((0..500).map(|_| GetRandom))
                .chain((0..2_000).rev().map(|i| Remove(i % kinds)))
                .collect();
            check(9, &calls);
        }
    }

    /// Koliko bajtova drži 100.000 članova: svi različiti, pa po deset istih.
    /// Brojke su na stranici.
    #[test]
    fn memory_of_100_000() {
        macro_rules! held {
            ($module:ident, $kinds:expr) => {{
                let before = LIVE.get();
                let mut all = $module::RandomizedCollection::with_seed(1);
                for i in 0..100_000 {
                    all.insert(i % $kinds);
                }
                LIVE.get() - before
            }};
        }
        let distinct = [
            held!(counts, 100_000),
            held!(sets_of_places, 100_000),
            held!(back_links, 100_000),
        ];
        let tens = [
            held!(counts, 10_000),
            held!(sets_of_places, 10_000),
            held!(back_links, 10_000),
        ];
        assert_eq!(distinct, [2_228_240, 13_195_408, 9_622_544]);
        assert_eq!(tens, [278_544, 3_058_192, 3_917_840]);
        // Sam niz raste udvostručavanjem, do 131.072 mesta. Meri se bez
        // klase, jer bi ona za svako dodavanje pregledala ceo niz.
        let before = LIVE.get();
        let mut values: Vec<i32> = Vec::new();
        for val in 0..100_000 {
            values.push(val);
        }
        assert_eq!(LIVE.get() - before, 524_288);
    }
}
