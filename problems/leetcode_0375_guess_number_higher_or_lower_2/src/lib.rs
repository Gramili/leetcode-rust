//! LeetCode 375: Guess Number Higher or Lower II.
//! https://leetcode.com/problems/guess-number-higher-or-lower-ii/
//!
//! Protivnik je zamislio broj od 1 do n. Svaki promašaj košta onoliko koliki
//! je pitani broj, a posle njega se kaže da li je zamišljeni veći ili manji.
//! Vrati najmanji iznos sa kojim se sigurno pogađa, ma koji broj bio
//! zamišljen. Važi 1 <= n <= 200.

pub mod interval_dp;
pub mod monotonic_queue;
pub mod recursion;

pub type Solution = fn(i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("recursion", recursion::get_money_amount),
    ("interval_dp", interval_dp::get_money_amount),
    ("monotonic_queue", monotonic_queue::get_money_amount),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prvi odgovori; proverava ih i `playable_strategy`.
    const KNOWN: [i32; 12] = [0, 1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 21];

    fn check(n: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            // rekurzija raste tri puta sa svakim brojem
            if name == "recursion" && n > 13 {
                continue;
            }
            assert_eq!(solve(n), expected, "{name}: {n}");
        }
    }

    /// Tabela cena, i najbolji prvi pokušaj za svaki deo.
    fn table(n: usize, first: impl Fn(usize, usize) -> usize) -> Vec<Vec<usize>> {
        let mut cost = vec![vec![0; n + 2]; n + 2];
        for low in (1..n).rev() {
            for high in low + 1..=n {
                cost[low][high] = (first(low, high)..=high)
                    .map(|x| x + cost[low][x - 1].max(cost[x + 1][high]))
                    .min()
                    .unwrap();
            }
        }
        cost
    }

    #[test]
    fn leetcode_examples() {
        check(10, 16);
        check(1, 0);
        check(2, 1);
    }

    #[test]
    fn every_n() {
        for (n, expected) in (1..).zip(KNOWN) {
            check(n, expected);
        }
        let cost = table(200, |low, _| low);
        for (n, &expected) in cost[1].iter().enumerate().take(201).skip(1) {
            let (n, expected) = (n as i32, expected as i32);
            assert_eq!(monotonic_queue::get_money_amount(n), expected, "{n}");
            // obična tabela je za svako veliko n predugačka u testu
            if n <= 60 || n % 20 == 0 {
                check(n, expected);
            }
        }
        assert_eq!(cost[1][100], 400);
        assert_eq!(cost[1][200], 952);
    }

    /// Nezavisan uzor: sva stabla pokušaja se naprave, i za svako se sabere
    /// šta plaća svaki zamišljeni broj. Odgovor je najbolje od najgorih.
    #[test]
    fn playable_strategy() {
        /// Za svako stablo nad delom: šta plaća svaki broj iz tog dela.
        fn trees(low: i32, high: i32) -> Vec<Vec<i32>> {
            if low > high {
                return vec![vec![]];
            }
            let mut all = Vec::new();
            for x in low..=high {
                for left in trees(low, x - 1) {
                    for right in trees(x + 1, high) {
                        let paid = left.iter().map(|c| c + x);
                        let paid = paid.chain([0]).chain(right.iter().map(|c| c + x));
                        all.push(paid.collect());
                    }
                }
            }
            all
        }
        for (n, expected) in (1..=8).zip(KNOWN) {
            let worst = trees(1, n)
                .into_iter()
                .map(|t| t.into_iter().max().unwrap());
            assert_eq!(worst.min(), Some(expected), "n={n}");
        }
    }

    /// Tvrdnja sa stranice: uvek sredina je skuplje.
    #[test]
    fn middle_is_not_best() {
        fn middle(low: i32, high: i32) -> i32 {
            if low >= high {
                return 0;
            }
            let x = low + (high - low) / 2;
            x + middle(low, x - 1).max(middle(x + 1, high))
        }
        assert_eq!((middle(1, 7), middle(1, 8)), (10, 17));
        assert_eq!((middle(1, 10), middle(1, 200)), (22, 1_203));
        assert_eq!(monotonic_queue::get_money_amount(8), 12);
    }

    /// Prečica „ne probaj ništa levo od sredine“ kvari neke delove, iako je
    /// odgovor za ceo opseg do 200 ipak tačan.
    #[test]
    fn upper_half_only() {
        let all = table(200, |low, _| low);
        let half = table(200, |low, high| (low + high) / 2);
        assert_eq!((all[8][20], half[8][20]), (49, 50));
        assert_eq!(all[1], half[1]);
    }

    /// Bez reda ne može: ni granica ni njen levi sused nisu uvek najbolji.
    #[test]
    fn queue_is_needed() {
        let cost = table(200, |low, _| low);
        let price = |x: usize| x + cost[1][x - 1].max(cost[x + 1][6]);
        assert_eq!([2, 3, 4, 5, 6].map(price), [10, 8, 9, 9, 12]);
    }
}
