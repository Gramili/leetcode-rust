//! LeetCode 486: Predict the Winner.
//! https://leetcode.com/problems/predict-the-winner/
//!
//! Dva igrača naizmenično uzimaju broj sa levog ili desnog kraja reda. Prvi
//! pobeđuje ako na kraju ima bar koliko i drugi. Brojeva je od 1 do 20, a
//! svaki je od 0 do 10⁷.

pub mod interval_table;
pub mod recursion;
pub mod single_row;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("recursion", recursion::predict_the_winner),
    ("interval_table", interval_table::predict_the_winner),
    ("single_row", single_row::predict_the_winner),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(nums: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {nums:?}");
        }
    }

    /// Prost oblik: broji poene oba igrača i zna ko je na potezu. Vraća
    /// najveću razliku (prvi minus drugi) koju prvi može da iznudi.
    fn play(row: &[i32], first: i32, second: i32, first_moves: bool) -> i32 {
        if row.is_empty() {
            return first - second;
        }
        let ends = [
            (row[0], &row[1..]),
            (row[row.len() - 1], &row[..row.len() - 1]),
        ];
        if first_moves {
            ends.map(|(take, rest)| play(rest, first + take, second, false))
                .into_iter()
                .max()
                .unwrap()
        } else {
            ends.map(|(take, rest)| play(rest, first, second + take, true))
                .into_iter()
                .min()
                .unwrap()
        }
    }

    fn expected(nums: &[i32]) -> bool {
        play(nums, 0, 0, true) >= 0
    }

    /// Svi redovi od `n` brojeva manjih od `base`.
    fn every_row(n: usize, base: i32) -> impl Iterator<Item = Vec<i32>> {
        (0..base.pow(n as u32))
            .map(move |code| (0..n as u32).map(|i| code / base.pow(i) % base).collect())
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            self.0 % limit
        }

        fn row(&mut self, n: usize, limit: u64) -> Vec<i32> {
            (0..n).map(|_| self.below(limit) as i32).collect()
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 5, 2], false);
        check(&[1, 5, 233, 7], true);
    }

    #[test]
    fn edges() {
        check(&[0], true); // 0 prema 0 je izjednačeno
        check(&[7], true);
        check(&[3, 3], true); // izjednačeno je pobeda prvog
        check(&[0, 0, 0], true);
        check(&[1, 2, 1], true); // 2 prema 2
        check(&[1, 3, 1], false); // koji god kraj, drugi uzima 3
        check(&[2, 4, 1, 3, 2], false);
        check(&[3, 9, 1, 5, 4], false);
    }

    #[test]
    fn every_small_row() {
        for (n, base) in [(1, 6), (2, 6), (3, 6), (4, 5), (5, 5), (6, 3), (7, 3)] {
            for nums in every_row(n, base) {
                check(&nums, expected(&nums));
            }
        }
    }

    /// Bojenje: prvi na parnom broju polja uvek dobije bar skuplju boju.
    #[test]
    fn even_length_never_loses() {
        let mut random = Random(11);
        for round in 0..400 {
            let nums = random.row(2 + 2 * (round % 6), 50);
            let even: i32 = nums.iter().step_by(2).sum();
            let odd: i32 = nums.iter().skip(1).step_by(2).sum();
            assert!(play(&nums, 0, 0, true) >= (even - odd).abs(), "{nums:?}");
            check(&nums, true);
        }
    }

    #[test]
    fn random_rows() {
        let mut random = Random(486);
        for round in 0..600 {
            let limit = [3, 10, 10_000_001][round % 3];
            let nums = random.row(1 + round % 13, limit);
            check(&nums, expected(&nums));
        }
    }

    #[test]
    fn largest() {
        check(&[10_000_000; 20], true);
        check(&[10_000_000; 19], true);
        // veliki brojevi na neparnim mestima: prvi ne može da ih dohvati
        let trap: Vec<i32> = (0..19).map(|i| i % 2 * 10_000_000).collect();
        check(&trap, false);
        let mut random = Random(20);
        for n in [17, 18, 19, 20] {
            let nums = random.row(n, 10_000_001);
            check(&nums, interval_table::predict_the_winner(nums.clone()));
        }
    }
}
