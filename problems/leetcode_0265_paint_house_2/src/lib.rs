//! LeetCode 265: Paint House II.
//! https://leetcode.com/problems/paint-house-ii/
//!
//! Kuće stoje u redu, a svaka se boji jednom od k boja, po svojim cenama.
//! Susedne ne smeju da budu iste boje. Vrati najmanju ukupnu cenu. Kuća ima
//! od 1 do 100, boja od 2 do 20, a svaka cena je od 1 do 20.

pub mod all_previous;
pub mod both_sides;
pub mod two_smallest;

pub type Solution = fn(Vec<Vec<i32>>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_previous", all_previous::min_cost_ii),
    ("both_sides", both_sides::min_cost_ii),
    ("two_smallest", two_smallest::min_cost_ii),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(costs: &[Vec<i32>], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(costs.to_vec()), expected, "{name}: {costs:?}");
        }
    }

    /// Nezavisan uzor: svih k^n bojenja, pa odbacivanje neispravnih.
    fn expected(costs: &[Vec<i32>]) -> i32 {
        let k = costs[0].len();
        (0..k.pow(costs.len() as u32))
            .filter_map(|mut code| {
                let mut colors = Vec::new();
                for _ in costs {
                    colors.push(code % k);
                    code /= k;
                }
                let allowed = colors.windows(2).all(|w| w[0] != w[1]);
                allowed.then(|| costs.iter().zip(&colors).map(|(h, &c)| h[c]).sum())
            })
            .min()
            .unwrap()
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }

        fn street(&mut self, n: usize, k: usize, top: usize) -> Vec<Vec<i32>> {
            (0..n)
                .map(|_| (0..k).map(|_| 1 + self.below(top) as i32).collect())
                .collect()
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[vec![1, 5, 3], vec![2, 9, 4]], 5);
        check(&[vec![1, 3], vec![2, 4]], 5);
    }

    #[test]
    fn borders_and_ties() {
        check(&[vec![8, 3]], 3); // jedna kuća
        check(&[vec![5; 20]], 5);
        // ista najjeftinija boja svuda: drugi zbir je stalno potreban
        check(&[vec![1, 9, 9, 9], vec![1, 9, 9, 9], vec![1, 9, 9, 9]], 11);
        // dva ista najmanja zbira: drugi mora da bude jednak prvom
        check(&[vec![2, 2, 9], vec![1, 7, 7]], 3);
        check(&[vec![2, 2, 9], vec![7, 1, 7]], 3);
        // najmanji stoji na početku, na kraju i u sredini
        check(&[vec![1, 5, 6], vec![1, 8, 8]], 6);
        check(&[vec![6, 5, 1], vec![8, 8, 1]], 6);
        check(&[vec![6, 1, 5], vec![8, 1, 8]], 6);
    }

    #[test]
    fn random_against_every_painting() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..4_000 {
            let (n, k) = (1 + random.below(5), 2 + random.below(4));
            let top = 1 + random.below(20);
            let costs = random.street(n, k, top);
            check(&costs, expected(&costs));
        }
    }

    /// Najviše kuća i boja; rešenja se porede međusobno.
    #[test]
    fn longest() {
        check(&vec![vec![20; 20]; 100], 2_000);
        // dve boje: ostaje samo smenjivanje
        check(&vec![vec![1, 20]; 100], 50 + 50 * 20);
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for _ in 0..200 {
            let (n, k) = (100 - random.below(20), 2 + random.below(19));
            let costs = random.street(n, k, 20);
            check(&costs, all_previous::min_cost_ii(costs.clone()));
        }
    }
}
