//! LeetCode 436: Find Right Interval.
//! https://leetcode.com/problems/find-right-interval/
//!
//! Dati su intervali `[početak, kraj]` i svi počeci su različiti. Za svaki
//! interval vrati mesto onog koji počinje na njegovom kraju ili posle, i to
//! što ranije; ako takvog nema, −1. Interval sme da bude odgovor i sebi.
//! Intervala je od 1 do 20.000, a vrednosti su od −10^6 do 10^6.

pub mod brute_force;
pub mod sorted_starts;
pub mod start_table;
pub mod two_pointers;

pub type Solution = fn(Vec<Vec<i32>>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("brute_force", brute_force::find_right_interval),
    ("sorted_starts", sorted_starts::find_right_interval),
    ("two_pointers", two_pointers::find_right_interval),
    ("start_table", start_table::find_right_interval),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeMap;

    fn check(intervals: &[[i32; 2]], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let input = intervals.iter().map(|v| v.to_vec()).collect();
            let shown = &intervals[..intervals.len().min(20)];
            assert!(solve(input) == expected, "{name}: {shown:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[[1, 2]], &[-1]);
        check(&[[3, 4], [2, 3], [1, 2]], &[-1, 0, 1]);
        check(&[[1, 4], [2, 3], [3, 4]], &[-1, 2, -1]);
    }

    #[test]
    fn borders() {
        // interval bez dužine je odgovor samom sebi
        check(&[[5, 5]], &[0]);
        check(&[[1, 1], [3, 4]], &[0, -1]);
        // negativni brojevi, i više intervala sa istim odgovorom
        check(&[[-9, -2], [-5, -1], [0, 0], [-1, 7]], &[3, 3, 2, -1]);
        // krajnje dozvoljene vrednosti
        let m = 1_000_000;
        check(&[[-m, m], [m, m], [0, 1]], &[1, 1, 1]);
        check(&[[-m, -m], [-m + 1, m]], &[0, -1]);
    }

    /// Uzor: uređena mapa početak → mesto.
    fn expected(intervals: &[[i32; 2]]) -> Vec<i32> {
        let map: BTreeMap<i32, i32> = (0..).zip(intervals).map(|(i, v)| (v[0], i)).collect();
        assert_eq!(
            map.len(),
            intervals.len(),
            "počeci moraju da budu različiti"
        );
        let right = |v: &[i32; 2]| map.range(v[1]..).next().map_or(-1, |(_, &i)| i);
        intervals.iter().map(right).collect()
    }

    struct Rng(u64);
    impl Rng {
        fn below(&mut self, limit: i32) -> i32 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as i32
        }
    }

    /// Različiti počeci iz opsega, slučajnim redom.
    fn random_intervals(rng: &mut Rng, n: i32, span: i32, longest: i32) -> Vec<[i32; 2]> {
        let mut used = std::collections::HashSet::new();
        let mut out = Vec::new();
        while (out.len() as i32) < n {
            let start = rng.below(span) - span / 2;
            if used.insert(start) {
                out.push([start, start + rng.below(longest + 1)]);
            }
        }
        out
    }

    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for _ in 0..30_000 {
            let n = 1 + rng.below(12);
            let (span, longest) = (n + rng.below(20), rng.below(10));
            let intervals = random_intervals(&mut rng, n, span, longest);
            check(&intervals, &expected(&intervals));
        }
    }

    #[test]
    fn largest() {
        let mut rng = Rng(42);
        for longest in [0, 50, 5_000] {
            let intervals = random_intervals(&mut rng, 20_000, 1_990_000, longest);
            let want = expected(&intervals);
            for (name, solve) in &SOLUTIONS[1..] {
                let input = intervals.iter().map(|v| v.to_vec()).collect();
                assert!(solve(input) == want, "{name}, {longest}");
            }
        }
        // Gruba sila u razvojnoj verziji traje sekundama, pa ide na manjem.
        let intervals = random_intervals(&mut rng, 2_000, 1_990_000, 5_000);
        check(&intervals, &expected(&intervals));
    }
}
