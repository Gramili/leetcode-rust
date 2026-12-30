//! LeetCode 475: Heaters.
//! https://leetcode.com/problems/heaters/
//!
//! Kuće i grejalice stoje na istoj pravoj. Sve grejalice imaju isti
//! poluprečnik. Vrati najmanji uz koji je svaka kuća zagrejana. I kuća i
//! grejalica ima od 1 do 30.000, na mestima od 1 do 10^9, bez ikakvog reda.

pub mod brute_force;
pub mod radius_search;
pub mod sorted_heaters;
pub mod two_pointers;

pub type Solution = fn(Vec<i32>, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::find_radius),
    ("sorted_heaters", sorted_heaters::find_radius),
    ("two_pointers", two_pointers::find_radius),
    ("radius_search", radius_search::find_radius),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeSet;

    fn check(houses: &[i32], heaters: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(houses.to_vec(), heaters.to_vec());
            assert_eq!(got, expected, "{name}: {houses:?} {heaters:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[2], 1);
        check(&[1, 2, 3, 4], &[1, 4], 1);
        check(&[1, 5], &[2], 3);
    }

    #[test]
    fn borders() {
        check(&[7], &[7], 0);
        // sve grejalice su sa iste strane
        check(&[1, 2], &[10, 20], 9);
        check(&[90, 100], &[10, 20], 80);
        // najbliža nije uvek desni sused, ni uvek levi
        check(&[9, 1, 14, 5, 22, 16], &[17, 3, 8, 28], 5);
        // više grejalica i kuća na istom mestu
        check(&[1, 5], &[1, 1, 5], 0);
        check(&[6, 6, 6], &[1, 1, 1, 4, 4, 9, 9], 2);
        // krajnje dozvoljene vrednosti
        let far = 1_000_000_000;
        check(&[1], &[far], far - 1);
        check(&[far], &[1], far - 1);
        check(&[1, far], &[1, far], 0);
        check(&[far, 1], &[500_000_000], 500_000_000);
    }

    struct Rng(u64);
    impl Rng {
        fn below(&mut self, limit: i32) -> i32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as i32
        }
        fn places(&mut self, n: i32, span: i32) -> Vec<i32> {
            (0..n).map(|_| 1 + self.below(span)).collect()
        }
    }

    /// Uzor po tekstu zadatka: probaj redom 0, 1, 2, ... dok ne bude dovoljno.
    fn smallest_radius(houses: &[i32], heaters: &[i32]) -> i32 {
        let warm = |r: i32| {
            houses
                .iter()
                .all(|h| heaters.iter().any(|x| (x - r..=x + r).contains(h)))
        };
        (0..).find(|&r| warm(r)).unwrap()
    }

    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for _ in 0..20_000 {
            let span = 1 + rng.below(40);
            let (m, n) = (1 + rng.below(9), 1 + rng.below(9));
            let (houses, heaters) = (rng.places(m, span), rng.places(n, span));
            check(&houses, &heaters, smallest_radius(&houses, &heaters));
        }
    }

    #[test]
    fn largest() {
        let mut rng = Rng(42);
        for heaters in [1, 30, 30_000] {
            let houses = rng.places(30_000, 1_000_000_000);
            let heaters = rng.places(heaters, 1_000_000_000);
            let set: BTreeSet<i32> = heaters.iter().copied().collect();
            let nearest = |&h: &i32| {
                let left = set.range(..=h).next_back().map(|x| h - x);
                let right = set.range(h..).next().map(|x| x - h);
                left.into_iter().chain(right).min().unwrap()
            };
            let want = houses.iter().map(nearest).max().unwrap();
            for (name, solve) in &SOLUTIONS[1..] {
                assert_eq!(solve(houses.clone(), heaters.clone()), want, "{name}");
            }
        }
    }
}
