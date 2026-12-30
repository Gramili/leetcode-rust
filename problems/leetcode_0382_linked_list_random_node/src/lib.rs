//! LeetCode 382: Linked List Random Node.
//! https://leetcode.com/problems/linked-list-random-node/
//!
//! Klasa dobije povezanu listu, a `get_random` vraća vrednost slučajnog
//! čvora, svakog sa istom šansom. Čvorova je od 1 do 10.000, vrednosti od
//! -10.000 do 10.000, a poziva najviše 10.000.

pub mod copy_to_vec;
pub mod count_then_walk;
pub mod reservoir;

use leetcode_types::ListNode;

/// Seme, lista i broj izvlačenja.
pub type Runner = fn(u64, Option<Box<ListNode>>, usize) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |seed, head, draws| {
            let list = $module::Solution::with_seed(head, seed);
            (0..draws).map(|_| list.get_random()).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("copy_to_vec", runner!(copy_to_vec)),
    ("count_then_walk", runner!(count_then_walk)),
    ("reservoir", runner!(reservoir)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use leetcode_types::list_from;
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

    #[test]
    fn leetcode_example() {
        for (name, run) in SOLUTIONS {
            for seed in 0..50 {
                let got = run(seed, list_from(&[1, 2, 3]), 20);
                assert!(got.iter().all(|v| [1, 2, 3].contains(v)), "{name}");
            }
        }
    }

    #[test]
    fn single_node() {
        for (name, run) in SOLUTIONS {
            for val in [-10_000, 0, 10_000] {
                assert_eq!(run(1, list_from(&[val]), 5), [val; 5], "{name}");
            }
        }
    }

    /// Primer sa stranice; isti generator je u `problem.js`.
    #[test]
    fn page_example() {
        let list = [12, 7, 7, 30, 5, 18];
        let want = [[7, 5, 7], [7, 5, 7], [5, 7, 7]];
        for ((name, run), want) in SOLUTIONS.into_iter().zip(want) {
            assert_eq!(run(5, list_from(&list), 3), want, "{name}");
        }
    }

    /// Prva dva rešenja od istog semena biraju isti redni broj, pa moraju
    /// da se slože u svakom izvlačenju.
    #[test]
    fn copy_and_walk_agree() {
        for n in 1..=200 {
            let values: Vec<i32> = (0..n).map(|i| (i * 37) % 50 - 25).collect();
            let copy = SOLUTIONS[0].1(n as u64, list_from(&values), 30);
            let walk = SOLUTIONS[1].1(n as u64, list_from(&values), 30);
            assert_eq!(copy, walk);
            let kept = SOLUTIONS[2].1(n as u64, list_from(&values), 30);
            assert!(kept.iter().all(|v| values.contains(v)));
        }
    }

    fn chi_square(count: &[usize], drawn: usize) -> f64 {
        let expected = drawn as f64 / count.len() as f64;
        count
            .iter()
            .map(|&c| (c as f64 - expected).powi(2) / expected)
            .sum()
    }

    /// Hi-kvadrat: za osam ishoda ravnomeran izbor pređe 24,3 jednom u
    /// hiljadu. Seme je stalno, pa test uvek daje isto.
    #[test]
    fn every_node_is_equally_likely() {
        let values: Vec<i32> = (0..8).collect();
        for (name, run) in SOLUTIONS {
            let mut count = [0; 8];
            for v in run(2_024, list_from(&values), 80_000) {
                count[v as usize] += 1;
            }
            let score = chi_square(&count, 80_000);
            assert!(score < 24.3, "{name}: {score}");
        }
    }

    /// Ista vrednost u dva čvora ima dvostruku šansu.
    #[test]
    fn repeated_value_counts_twice() {
        for (name, run) in SOLUTIONS {
            let got = run(3, list_from(&[7, 1, 7, 2]), 40_000);
            let sevens = got.iter().filter(|&&v| v == 7).count();
            assert!((19_500..20_500).contains(&sevens), "{name}: {sevens}");
        }
    }

    /// Dokaz nabrajanjem: za dužinu n ima n! jednako verovatnih nizova
    /// bacanja, i svaki čvor ostane sačuvan u tačno (n - 1)! njih.
    #[test]
    fn all_reservoir_outcomes() {
        for n in 1..=8usize {
            let total: usize = (1..=n).product();
            let mut count = vec![0; n];
            for code in 0..total {
                let (mut rest, mut kept) = (code, 0);
                for seen in 2..=n {
                    if rest % seen == 0 {
                        kept = seen - 1;
                    }
                    rest /= seen;
                }
                count[kept] += 1;
            }
            assert_eq!(count, vec![total / n; n]);
        }
    }

    /// Pogrešno pravilo sa stranice: novčić za svaki čvor. Od 2^(n - 1)
    /// ishoda poslednji čvor dobije polovinu.
    #[test]
    fn coin_flips_favour_the_end() {
        let n = 5;
        let mut count = vec![0; n];
        for code in 0..1u32 << (n - 1) {
            let kept = (1..n).rev().find(|&i| code >> (i - 1) & 1 == 1);
            count[kept.unwrap_or(0)] += 1;
        }
        assert_eq!(count, [1, 1, 2, 4, 8]);
    }

    #[test]
    fn new_is_seeded_differently() {
        let values: Vec<i32> = (0..1_000).collect();
        let draw = || {
            let list = reservoir::Solution::new(list_from(&values));
            (0..20).map(|_| list.get_random()).collect::<Vec<i32>>()
        };
        assert_ne!(draw(), draw());
    }

    /// Najduža lista i najviše izvlačenja za izabrano rešenje; kod druga dva
    /// je izvlačenja manje, jer svako prolazi kroz listu.
    #[test]
    fn largest() {
        let values: Vec<i32> = (0..10_000).collect();
        for ((name, run), draws) in SOLUTIONS.into_iter().zip([10_000, 300, 100]) {
            let mut got = run(1, list_from(&values), draws);
            assert!(got.iter().all(|v| (0..10_000).contains(v)), "{name}");
            got.sort_unstable();
            got.dedup();
            // Ponavljanja ima, ali malo: izbor pokriva celu listu.
            assert!(got.len() > draws * 6 / 10, "{name}: {}", got.len());
        }
    }

    /// Koliko bajtova ostaje posle `new` za 10.000 čvorova: niz i lista.
    #[test]
    fn memory_of_10_000() {
        let values: Vec<i32> = (0..10_000).collect();
        macro_rules! held {
            ($module:ident) => {{
                let before = LIVE.get();
                let kept = $module::Solution::with_seed(list_from(&values), 1);
                let held = LIVE.get() - before;
                assert!((0..10_000).contains(&kept.get_random()));
                held
            }};
        }
        // Niz raste udvostručavanjem, do 16.384 mesta po četiri bajta.
        assert_eq!(held!(copy_to_vec), 65_536);
        assert_eq!(held!(count_then_walk), 160_000);
        assert_eq!(held!(reservoir), 160_000);
    }
}
