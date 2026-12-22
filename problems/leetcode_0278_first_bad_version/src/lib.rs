//! LeetCode 278: First Bad Version.
//! https://leetcode.com/problems/first-bad-version/
//!
//! Verzije su 1, 2, ..., n. Od neke nadalje su sve neispravne. Nađi prvu
//! neispravnu, uz što manje poziva `isBadVersion(version)`. Važi
//! 1 <= bad <= n <= 2^31 - 1, dakle bar jedna je neispravna.
//!
//! Na LeetCode-u `isBadVersion` daje sam sajt; ovde stiže kao zatvorenje,
//! a odgovore zna `Releases`, koja i broji pozive.

pub mod binary_search;
pub mod exponential_search;
pub mod linear_scan;

use std::cell::Cell;
use std::hint::{black_box, spin_loop};

/// Izdanja od kojih je `bad` prvo neispravno.
pub struct Releases {
    pub n: i32,
    bad: i32,
    calls: Cell<usize>,
    /// Koliko praznih koraka traje jedna provera.
    pub work: u32,
}

impl Releases {
    pub fn new(n: i32, bad: i32) -> Self {
        assert!(1 <= bad && bad <= n);
        Releases {
            n,
            bad,
            calls: Cell::new(0),
            work: 0,
        }
    }

    pub fn is_bad_version(&self, version: i32) -> bool {
        self.calls.set(self.calls.get() + 1);
        for _ in 0..self.work {
            spin_loop();
        }
        // black_box: prevodilac ne sme da sračuna granicu bez pitanja
        version >= black_box(self.bad)
    }

    /// Koliko je provera bilo od prošlog čitanja.
    pub fn take_calls(&self) -> usize {
        self.calls.take()
    }
}

pub type Runner = fn(&Releases) -> i32;

/// Isti omotač za svako rešenje: pitanje izdanjima postaje zatvorenje.
macro_rules! runner {
    ($module:ident) => {
        |r: &Releases| $module::first_bad_version(r.n, |v| r.is_bad_version(v))
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("linear_scan", runner!(linear_scan)),
    ("binary_search", runner!(binary_search)),
    ("exponential_search", runner!(exponential_search)),
];

#[cfg(test)]
mod tests {
    use super::*;

    const LONGEST: i32 = i32::MAX;

    /// ⌈log2 n⌉, bez zaokruživanja decimalnih brojeva.
    fn halvings(n: i32) -> usize {
        (n as u32).next_power_of_two().ilog2() as usize
    }

    fn check(n: i32, bad: i32) {
        let releases = Releases::new(n, bad);
        for (name, solve) in SOLUTIONS {
            // redom do dve milijarde ne može da se čeka
            if name == "linear_scan" && bad > 1_000_000 {
                continue;
            }
            assert_eq!(solve(&releases), bad, "{name}: n={n}");
            let calls = releases.take_calls();
            let most = match name {
                "linear_scan" => bad.min(n - 1) as usize,
                "binary_search" => halvings(n),
                _ => 2 * bad.ilog2() as usize + 2,
            };
            assert!(calls <= most, "{name}: n={n}, bad={bad}, {calls} poziva");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(5, 4);
        check(1, 1);
    }

    #[test]
    fn every_small_case() {
        for n in 1..=130 {
            for bad in 1..=n {
                check(n, bad);
            }
        }
    }

    /// Brojevi na kojima zbir krajeva ne staje u i32.
    #[test]
    fn near_the_limit() {
        for bad in [1, 2, 3, 1_000_000, 1 << 30, (1 << 30) + 1] {
            check(LONGEST, bad);
        }
        for bad in [LONGEST - 2, LONGEST - 1, LONGEST] {
            check(LONGEST, bad);
        }
        check(2_126_753_390, 1_702_766_719);
    }

    /// Tvrdnja sa stranice: naivna sredina se prelije već u drugom krugu.
    #[test]
    fn naive_middle_overflows() {
        let (n, bad) = (2_126_753_390_i32, 1_702_766_719);
        let middle = (1 + n) / 2;
        assert_eq!(middle, 1_063_376_695);
        assert!(middle < bad);
        let low = middle + 1;
        assert_eq!(low.checked_add(n), None);
        assert_eq!(low.wrapping_add(n) / 2, -552_418_605);
        assert_eq!(low + (n - low) / 2, 1_595_065_043);
        assert_eq!(low.midpoint(n), 1_595_065_043);
    }

    #[test]
    fn exact_calls() {
        let calls = |solve: Runner, n, bad| {
            let releases = Releases::new(n, bad);
            assert_eq!(solve(&releases), bad);
            releases.take_calls()
        };
        let [_, (_, halving), (_, jumps)] = SOLUTIONS;
        // najveće n: polovljenje pita 30 ili 31 put, ma gde bila greška
        assert_eq!(calls(halving, LONGEST, LONGEST), 30);
        assert_eq!(calls(halving, LONGEST, 1), 31);
        // skokovi: jedan poziv kad je neispravna prva, a najviše 61
        assert_eq!(calls(jumps, LONGEST, 1), 1);
        assert_eq!(calls(jumps, LONGEST, LONGEST), 60);
        assert_eq!(calls(jumps, LONGEST, (1 << 30) + 1), 61);
        assert_eq!(calls(jumps, LONGEST, 1_000), 20);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..20_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + ((state >> 33) as i32 >> (state % 31)).min(LONGEST - 1);
            let bad = 1 + ((state >> 7) % n as u64) as i32;
            // redom samo za kratke, da test ne traje
            if n <= 2_000 {
                check(n, bad);
            } else {
                for (name, solve) in &SOLUTIONS[1..] {
                    assert_eq!(solve(&Releases::new(n, bad)), bad, "{name}: n={n}");
                }
            }
        }
    }
}
