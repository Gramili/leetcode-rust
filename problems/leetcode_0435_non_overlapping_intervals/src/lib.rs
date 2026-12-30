//! LeetCode 435: Non-overlapping Intervals.
//! https://leetcode.com/problems/non-overlapping-intervals/
//!
//! Dati su intervali `[početak, kraj]`. Koliko ih je najmanje potrebno
//! izbaciti da se preostali ne preklapaju? Intervali koji se samo dodiruju
//! ne smetaju jedan drugom. Intervala je od 1 do 10^5, krajevi su od
//! −50.000 do 50.000, i početak je uvek manji od kraja.

pub mod dp_all_pairs;
pub mod dp_binary_search;
pub mod earliest_end;
pub mod end_table;
pub mod smaller_end;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("dp_all_pairs", dp_all_pairs::erase_overlap_intervals),
    (
        "dp_binary_search",
        dp_binary_search::erase_overlap_intervals,
    ),
    ("smaller_end", smaller_end::erase_overlap_intervals),
    ("earliest_end", earliest_end::erase_overlap_intervals),
    ("end_table", end_table::erase_overlap_intervals),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check_with(solutions: &[(&str, Solution)], spans: &[[i32; 2]], expected: i32) {
        for (name, solve) in solutions {
            let input = spans.iter().map(|v| v.to_vec()).collect();
            let shown = &spans[..spans.len().min(20)];
            assert_eq!(solve(input), expected, "{name}: {shown:?}");
        }
    }

    fn check(spans: &[[i32; 2]], expected: i32) {
        check_with(&SOLUTIONS, spans, expected);
    }

    #[test]
    fn leetcode_examples() {
        check(&[[1, 2], [2, 3], [3, 4], [1, 3]], 1);
        check(&[[1, 2], [1, 2], [1, 2]], 2);
        check(&[[1, 2], [2, 3]], 0);
    }

    #[test]
    fn borders() {
        check(&[[-50_000, 50_000]], 0);
        // dodir na nuli i negativni brojevi
        check(&[[-3, 0], [0, 4], [-10, -3]], 0);
        // jedan dugačak preko tri kratka: izbacuje se on
        check(&[[-9, 9], [-8, -5], [-5, 0], [3, 8]], 1);
        // najraniji početak vara
        check(&[[0, 10], [1, 2], [3, 4], [5, 6]], 1);
        // najkraći vara: on ruši dva koja mogu zajedno
        check(&[[1, 5], [4, 7], [6, 11]], 1);
        // isti kraj, različiti počeci
        check(&[[1, 6], [4, 6], [5, 6], [0, 4]], 2);
        // ceo raspon, krajnje dozvoljene vrednosti
        check(
            &[[-50_000, -49_999], [49_999, 50_000], [-49_999, 49_999]],
            0,
        );
    }

    /// Uzor: svi podskupovi, dakle bez ikakvog pravila o izboru.
    fn expected(spans: &[[i32; 2]]) -> i32 {
        let clash = |a: &[i32; 2], b: &[i32; 2]| a[0] < b[1] && b[0] < a[1];
        let bad: Vec<u32> = spans
            .iter()
            .enumerate()
            .map(|(i, a)| {
                let hits = spans.iter().enumerate();
                let hits = hits.filter(|&(j, b)| j != i && clash(a, b));
                hits.map(|(j, _)| 1 << j).sum()
            })
            .collect();
        let fine = |set: u32| (0..spans.len()).all(|i| set >> i & 1 == 0 || set & bad[i] == 0);
        let sets = (0..1_u32 << spans.len()).filter(|&set| fine(set));
        spans.len() as i32 - sets.map(u32::count_ones).max().unwrap_or(0) as i32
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

    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for _ in 0..15_000 {
            let (top, longest) = (3 + rng.below(25), 1 + rng.below(12));
            let spans: Vec<[i32; 2]> = (0..1 + rng.below(9))
                .map(|_| {
                    let start = rng.below(top) - top / 2;
                    [start, start + 1 + rng.below(longest)]
                })
                .collect();
            check(&spans, expected(&spans));
        }
    }

    /// Najviše intervala. Kvadratno rešenje bi trajalo minutima, pa se ono
    /// proverava na 2.000.
    #[test]
    fn largest() {
        let quick = &SOLUTIONS[1..];
        let n = 100_000;
        check_with(quick, &vec![[-50_000, 50_000]; n], n as i32 - 1);
        // lanac dodira, izmešan i ceo zadržan
        let chain: Vec<[i32; 2]> = (0..n as i64)
            .map(|i| {
                let at = (i * 7_919 % n as i64) as i32 - 50_000;
                [at, at + 1]
            })
            .collect();
        check_with(quick, &chain, 0);
        let mut rng = Rng(42);
        let mut spans = |n: i32| -> Vec<[i32; 2]> {
            let one = |_| {
                let start = rng.below(99_000) - 50_000;
                [start, start + 1 + rng.below(1_000)]
            };
            (0..n).map(one).collect()
        };
        let small = spans(2_000);
        let input = |s: &[[i32; 2]]| s.iter().map(|v| v.to_vec()).collect::<Vec<_>>();
        check(&small, dp_all_pairs::erase_overlap_intervals(input(&small)));
        let big = spans(n as i32);
        check_with(
            quick,
            &big,
            dp_binary_search::erase_overlap_intervals(input(&big)),
        );
    }
}
