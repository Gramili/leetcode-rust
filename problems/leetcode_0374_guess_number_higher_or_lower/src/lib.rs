//! LeetCode 374: Guess Number Higher or Lower.
//! https://leetcode.com/problems/guess-number-higher-or-lower/
//!
//! Protivnik je zamislio ceo broj od 1 do n. Na pitanje `guess(num)` odgovara
//! sa 0 kad je pogođen, -1 kad je zamišljeni broj manji od num, i 1 kad je
//! veći. Nađi broj. Važi 1 <= pick <= n <= 2^31 - 1.
//!
//! Na LeetCode-u `guess` daje sam sajt; ovde stiže kao zatvorenje, a odgovore
//! zna `Game`, koja i broji pozive.

pub mod binary_search;
pub mod linear_scan;
pub mod three_parts;

use std::cell::Cell;
use std::hint::{black_box, spin_loop};

/// Igra u kojoj je zamišljen broj `pick`.
pub struct Game {
    pub n: i32,
    pick: i32,
    calls: Cell<usize>,
    /// Koliko praznih koraka traje jedan odgovor.
    pub work: u32,
}

impl Game {
    pub fn new(n: i32, pick: i32) -> Self {
        assert!(1 <= pick && pick <= n);
        Game {
            n,
            pick,
            calls: Cell::new(0),
            work: 0,
        }
    }

    pub fn guess(&self, number: i32) -> i32 {
        // Pitanje van opsega je greška rešenja, a ne deo igre.
        debug_assert!(1 <= number && number <= self.n);
        self.calls.set(self.calls.get() + 1);
        for _ in 0..self.work {
            spin_loop();
        }
        // black_box: prevodilac ne sme da sračuna broj bez pitanja
        black_box(self.pick).cmp(&number) as i32
    }

    /// Koliko je pitanja bilo od prošlog čitanja.
    pub fn take_calls(&self) -> usize {
        self.calls.take()
    }
}

pub type Runner = fn(&Game) -> i32;

/// Isti omotač za svako rešenje: pitanje igri postaje zatvorenje.
macro_rules! runner {
    ($module:ident) => {
        |g: &Game| $module::guess_number(g.n, |x| g.guess(x))
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("linear_scan", runner!(linear_scan)),
    ("binary_search", runner!(binary_search)),
    ("three_parts", runner!(three_parts)),
];

#[cfg(test)]
mod tests {
    use super::*;

    const LONGEST: i32 = i32::MAX;

    fn check(n: i32, pick: i32) {
        let game = Game::new(n, pick);
        for (name, solve) in SOLUTIONS {
            // redom do dve milijarde ne može da se čeka
            if name == "linear_scan" && pick > 1_000_000 {
                continue;
            }
            assert_eq!(solve(&game), pick, "{name}: n={n}");
            let calls = game.take_calls();
            let most = match name {
                "linear_scan" => pick.min(n - 1) as usize,
                "binary_search" => n.ilog2() as usize,
                _ => 38,
            };
            assert!(calls <= most, "{name}: n={n}, pick={pick}, {calls} poziva");
        }
    }

    fn calls(solve: Runner, n: i32, pick: i32) -> usize {
        let game = Game::new(n, pick);
        assert_eq!(solve(&game), pick);
        game.take_calls()
    }

    #[test]
    fn leetcode_examples() {
        check(10, 6);
        check(1, 1);
        check(2, 1);
        check(2, 2);
    }

    #[test]
    fn every_small_case() {
        for n in 1..=150 {
            for pick in 1..=n {
                check(n, pick);
            }
        }
    }

    /// Brojevi na kojima zbir krajeva ne staje u i32.
    #[test]
    fn near_the_limit() {
        for pick in [1, 2, 3, 1_000_000, 1 << 30, (1 << 30) + 1] {
            check(LONGEST, pick);
        }
        for pick in [LONGEST - 2, LONGEST - 1, LONGEST] {
            check(LONGEST, pick);
        }
    }

    /// Tvrdnja sa stranice: naivna sredina se prelije u drugom krugu.
    #[test]
    fn naive_middle_overflows() {
        let middle = 1 + (LONGEST - 1) / 2;
        assert_eq!(middle, 1_073_741_824);
        let low = middle + 1;
        assert_eq!(low.checked_add(LONGEST), None);
        assert_eq!(low.wrapping_add(LONGEST) / 2, -536_870_912);
        assert_eq!(low + (LONGEST - low) / 2, 1_610_612_736);
    }

    /// Odgovor funkcije guess: smer se odnosi na zamišljeni broj.
    #[test]
    fn direction() {
        let game = Game::new(10, 6);
        assert_eq!(game.guess(5), 1); // zamišljeni je veći
        assert_eq!(game.guess(8), -1); // zamišljeni je manji
        assert_eq!(game.guess(6), 0);
    }

    /// Zbir i najveći broj poziva kad je zamišljen svaki broj po jednom.
    #[test]
    fn exact_calls_for_all_picks() {
        let totals = |solve: Runner, n: i32| {
            let all: Vec<usize> = (1..=n).map(|pick| calls(solve, n, pick)).collect();
            (
                all.iter().max().copied().unwrap(),
                all.iter().sum::<usize>(),
            )
        };
        let [_, (_, halves), (_, thirds)] = SOLUTIONS;
        assert_eq!((totals(halves, 20), totals(thirds, 20)), ((4, 66), (6, 72)));
        assert_eq!(totals(halves, 1_000), (9, 8_498));
        assert_eq!(totals(thirds, 1_000), (12, 9_362));
        assert_eq!(totals(halves, 1_000_000), (19, 18_475_732));
        assert_eq!(totals(thirds, 1_000_000), (24, 19_428_434));
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..20_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let n = 1 + ((state >> 33) as i32 >> (state % 31)).min(LONGEST - 1);
            let pick = 1 + ((state >> 7) % n as u64) as i32;
            // redom samo za kratke, da test ne traje
            if n <= 2_000 {
                check(n, pick);
            } else {
                for (_, solve) in &SOLUTIONS[1..] {
                    calls(*solve, n, pick);
                }
            }
        }
    }
}
