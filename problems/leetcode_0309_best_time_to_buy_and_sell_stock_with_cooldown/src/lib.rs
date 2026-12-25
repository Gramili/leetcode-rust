//! LeetCode 309: Best Time to Buy and Sell Stock with Cooldown.
//! https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/
//!
//! Poznate su cene akcije po danima. Trguje se koliko god puta, u ruci je
//! najviše jedna akcija, a dan posle prodaje ne sme da se kupuje. Vrati
//! najveću zaradu. Dana je od 1 do 5000, a cene su od 0 do 1000.

pub mod brute_force;
pub mod every_purchase;
pub mod states;

pub type Solution = fn(Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::max_profit),
    ("every_purchase", every_purchase::max_profit),
    ("states", states::max_profit),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(prices: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(prices.to_vec()), expected, "{name}: {prices:?}");
        }
    }

    /// Prost oblik, bez rekurzije i stanja: svaki podskup dana je spisak
    /// kupovina i prodaja naizmenično; loši se odbace.
    fn simple(prices: &[i32]) -> i32 {
        let mut best = 0;
        for set in 0..1_u32 << prices.len() {
            let days: Vec<usize> = (0..prices.len()).filter(|d| set >> d & 1 == 1).collect();
            // Par je kupovina pa prodaja, a između parova je dan pauze.
            let paused = days
                .chunks(2)
                .zip(days.chunks(2).skip(1))
                .all(|(a, b)| b[0] > a[1] + 1);
            if days.len().is_multiple_of(2) && paused {
                let profit = days.chunks(2).map(|t| prices[t[1]] - prices[t[0]]).sum();
                best = best.max(profit);
            }
        }
        best
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 0, 2], 3);
        check(&[1], 0);
    }

    #[test]
    fn borders() {
        check(&[5, 3], 0);
        check(&[3, 5], 2);
        check(&[0, 0, 0], 0);
        check(&[9, 7, 4, 2], 0);
        check(&[1, 2, 3, 4, 5], 4);
        // pauza padne na dan pada, pa ništa ne košta
        check(&[1, 4, 9, 2, 6], 8);
        // pauza pojede dno: bez nje bi bilo 6
        check(&[1, 4, 1, 4], 3);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..5_000 {
            let n = 1 + below(10) as usize;
            let top = [3, 10, 1_001][below(3) as usize];
            let prices: Vec<i32> = (0..n).map(|_| below(top) as i32).collect();
            check(&prices, simple(&prices));
        }
    }

    /// Najduži ulaz; gruba sila ga ne bi završila.
    #[test]
    fn longest() {
        // 0, 1000, 0, 1000...: svaka trgovina i pauza troše četiri dana
        let jumps: Vec<i32> = (0..5_000).map(|d| d % 2 * 1_000).collect();
        // dan kupovine, dan prodaje, pauza: pravilan ritam od tri dana
        let steps: Vec<i32> = (0..5_000).map(|d| [0, 1_000, 0][d % 3]).collect();
        let rising: Vec<i32> = (0..5_000).map(|d| d / 5).collect();
        let falling: Vec<i32> = (0..5_000).map(|d| 999 - d / 5).collect();
        for (prices, expected) in [
            (jumps, 1_250_000),
            (steps, 1_667_000),
            (rising, 999),
            (falling, 0),
        ] {
            assert_eq!(every_purchase::max_profit(prices.clone()), expected);
            assert_eq!(states::max_profit(prices), expected);
        }
    }

    /// Duži slučajni ulazi: dva brza rešenja jedno prema drugom.
    #[test]
    fn long_random() {
        let mut price = 500;
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for n in [100, 999, 3_000] {
            let prices: Vec<i32> = (0..n)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    price = (price + (state >> 20) as i32 % 21).clamp(0, 1_000);
                    price
                })
                .collect();
            let expected = every_purchase::max_profit(prices.clone());
            assert_eq!(states::max_profit(prices), expected);
        }
    }

    /// Broj poziva grube sile sa stranice: raste oko 1,755 puta po danu.
    #[test]
    fn number_of_calls() {
        fn calls(days: usize) -> [u64; 2] {
            // [bez akcije, sa akcijom], redom za 0, 1, 2... dana
            let mut table = vec![[1, 1]];
            for d in 1..=days {
                let [free, hold] = table[d - 1];
                let after_pause = table[d.saturating_sub(2)][0];
                table.push([1 + free + hold, 1 + hold + after_pause]);
            }
            table[days]
        }
        assert_eq!(calls(1)[0], 3);
        let ratio = calls(41)[0] as f64 / calls(40)[0] as f64;
        assert!((ratio - 1.755).abs() < 0.001, "{ratio}");
        assert_eq!((calls(20)[0], calls(30)[0]), (194_457, 53_863_463));
    }
}
