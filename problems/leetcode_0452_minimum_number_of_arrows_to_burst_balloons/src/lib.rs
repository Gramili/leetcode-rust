//! LeetCode 452: Minimum Number of Arrows to Burst Balloons.
//! https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/
//!
//! Svaki balon zauzima deo ose `[početak, kraj]`, sa oba kraja. Uspravna
//! strela kroz x probija sve balone koji sadrže x. Koliko je strela najmanje
//! potrebno za sve? Balona je od 1 do 10^5, krajevi su bilo koji `i32`, i
//! početak je uvek manji od kraja.

pub mod common_part;
pub mod disjoint_chain;
pub mod earliest_end;
pub mod repeated_scan;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("disjoint_chain", disjoint_chain::find_min_arrow_shots),
    ("repeated_scan", repeated_scan::find_min_arrow_shots),
    ("common_part", common_part::find_min_arrow_shots),
    ("earliest_end", earliest_end::find_min_arrow_shots),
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
        check(&[[10, 16], [2, 8], [1, 6], [7, 12]], 2);
        check(&[[1, 2], [3, 4], [5, 6], [7, 8]], 4);
        check(&[[1, 2], [2, 3], [3, 4], [4, 5]], 2);
    }

    #[test]
    fn borders() {
        const LOW: i32 = i32::MIN;
        const HIGH: i32 = i32::MAX;
        check(&[[LOW, HIGH]], 1);
        // početak u najmanjem broju: nijedna strela još nije ispaljena
        check(&[[LOW, LOW + 1]], 1);
        check(&[[LOW, LOW + 1], [LOW + 2, HIGH]], 2);
        // razlika krajeva prelazi i32
        check(&[[HIGH - 1, HIGH], [LOW, LOW + 1]], 2);
        check(&[[LOW, 0], [0, HIGH]], 1);
        check(&[[LOW, -1], [0, HIGH]], 2);
        // isti baloni
        check(&[[3, 7], [3, 7], [3, 7]], 1);
        // dugačak počinje prvi, a ne sme on da određuje grupu
        check(&[[0, 20], [1, 2], [5, 6], [9, 10]], 3);
        // najviše pogođenih odjednom nije najbolji početak
        check(&[[-5, -2], [-4, 1], [-2, 3], [0, 5], [1, 6], [5, 8]], 2);
    }

    /// Uzor za strele: svi podskupovi krajeva kao mesta gađanja.
    fn fewest_arrows(spans: &[[i32; 2]]) -> i32 {
        let hits: Vec<u32> = spans
            .iter()
            .map(|shot| {
                let on = spans.iter().enumerate();
                let on = on.filter(|(_, s)| s[0] <= shot[1] && shot[1] <= s[1]);
                on.map(|(i, _)| 1 << i).sum()
            })
            .collect();
        let all = (1_u32 << spans.len()) - 1;
        let covers = |set: u32| {
            let used = (0..spans.len()).filter(|&i| set >> i & 1 == 1);
            used.fold(0, |seen, i| seen | hits[i]) == all
        };
        let sets = (0..=all).filter(|&set| covers(set));
        sets.map(u32::count_ones).min().unwrap() as i32
    }

    /// Najviše balona koji po paru nemaju zajedničku tačku, preko svih skupova.
    fn most_apart(spans: &[[i32; 2]]) -> i32 {
        let apart = |set: u32| {
            let on = |i: &usize| set >> i & 1 == 1;
            (0..spans.len()).filter(on).all(|i| {
                let others = (i + 1..spans.len()).filter(on);
                others
                    .map(|j| (spans[i], spans[j]))
                    .all(|(a, b)| a[1] < b[0] || b[1] < a[0])
            })
        };
        let sets = (0..1_u32 << spans.len()).filter(|&set| apart(set));
        sets.map(u32::count_ones).max().unwrap() as i32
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

    /// Uz odgovor se proverava i tvrdnja sa stranice: najmanje strela je
    /// tačno koliko i najviše razdvojenih balona.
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
            let arrows = fewest_arrows(&spans);
            assert_eq!(arrows, most_apart(&spans), "{spans:?}");
            check(&spans, arrows);
        }
    }

    /// Najviše balona. Kvadratna rešenja se tu proveravaju samo kad je
    /// strela malo, a inače na 3.000.
    #[test]
    fn largest() {
        let n = 100_000;
        let quick = &SOLUTIONS[2..];
        check_with(&SOLUTIONS[1..], &vec![[i32::MIN, i32::MAX]; n], 1);
        // svi razdvojeni, izmešani, preko skoro celog i32
        let apart = |n: i64| -> Vec<[i32; 2]> {
            let place = |i: i64| (i * 7_919 % n) * (4_294_000_000 / n);
            let at = |i| (place(i) + i32::MIN as i64) as i32;
            (0..n).map(|i| [at(i), at(i) + 1]).collect()
        };
        check_with(quick, &apart(n as i64), n as i32);
        check(&apart(3_000), 3_000);
        // lanac dodira: jedna strela na svaka dva
        let chain: Vec<[i32; 2]> = (0..n as i32).map(|i| [i, i + 1]).collect();
        check_with(quick, &chain, n as i32 / 2);
        let mut rng = Rng(42);
        let mut spans = |n: i32| -> Vec<[i32; 2]> {
            let one = |_| {
                let start = rng.below(1_000_000_000);
                [start, start + 1 + rng.below(1_000_000)]
            };
            (0..n).map(one).collect()
        };
        let input = |s: &[[i32; 2]]| s.iter().map(|v| v.to_vec()).collect::<Vec<_>>();
        let small = spans(3_000);
        check(&small, disjoint_chain::find_min_arrow_shots(input(&small)));
        let middle = spans(20_000);
        let want = repeated_scan::find_min_arrow_shots(input(&middle));
        check_with(quick, &middle, want);
        let big = spans(n as i32);
        let want = common_part::find_min_arrow_shots(input(&big));
        check_with(quick, &big, want);
    }
}
