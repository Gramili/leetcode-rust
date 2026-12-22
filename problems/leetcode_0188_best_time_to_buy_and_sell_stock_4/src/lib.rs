//! LeetCode 188: Best Time to Buy and Sell Stock IV.
//! https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/
//!
//! Date su cene po danima i broj k. Dozvoljeno je najviše k trgovina
//! (kupi, pa prodaj), jedna za drugom. Vrati najveću ukupnu zaradu.

pub mod fee_search;
pub mod states;
pub mod valley_peak;

pub type Solver = fn(i32, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("states", states::max_profit),
    ("fee_search", fee_search::max_profit),
    ("valley_peak", valley_peak::max_profit),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(k: i32, prices: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(k, prices.to_vec()),
                expected,
                "{name}: {k} {prices:?}"
            );
        }
    }

    /// Uzor po definiciji: za svaki broj trgovina i svaki dan prodaje
    /// proba svaki dan kupovine. O(k · n²), bez ijedne prečice.
    fn reference(k: i32, prices: &[i32]) -> i32 {
        let mut row = vec![0; prices.len()];
        for _ in 0..k {
            let mut next = vec![0; prices.len()];
            for sell in 1..prices.len() {
                let trade = (0..sell).map(|buy| row[buy] + prices[sell] - prices[buy]);
                next[sell] = next[sell - 1].max(trade.max().unwrap());
            }
            row = next;
        }
        row[prices.len() - 1]
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }
    }

    #[test]
    fn leetcode_examples() {
        check(2, &[2, 4, 1], 2);
        check(2, &[3, 2, 6, 5, 0, 3], 7);
    }

    /// Ni dva najveća rasta (11), ni najbolja trgovina pa najbolja u
    /// ostatku (12) ne daju najveću zaradu (13).
    #[test]
    fn shortcuts_fail_here() {
        let prices = [6, 1, 4, 3, 7, 2, 9, 0, 4];
        for (k, best) in [(1, 8), (2, 13), (3, 17), (4, 18), (5, 18), (100, 18)] {
            check(k, &prices, best);
        }
    }

    #[test]
    fn nothing_to_earn() {
        check(1, &[5], 0);
        check(100, &[5], 0);
        check(3, &[9, 7, 4, 1], 0);
        check(3, &[4, 4, 4, 4], 0);
    }

    #[test]
    fn flat_parts_and_edges() {
        check(1, &[1, 1, 5, 5, 5], 4);
        check(2, &[3, 3, 1, 1, 4, 4, 2, 2, 6], 7);
        check(1, &[1, 2], 1);
        check(2, &[2, 9, 4, 6, 5, 8, 1], 11);
    }

    /// Svi nizovi do 7 dana sa cenama od 0 do 3, za svako k do 5.
    #[test]
    fn every_small_array() {
        for len in 1..=7u32 {
            for code in 0..4u32.pow(len) {
                let prices: Vec<i32> = (0..len).map(|i| (code >> (2 * i) & 3) as i32).collect();
                for k in 1..=5 {
                    check(k, &prices, reference(k, &prices));
                }
            }
        }
    }

    #[test]
    fn random_against_reference() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for round in 0..2_000 {
            let n = 1 + random.below(60);
            // malo različitih cena daje mnogo jednakih dobitaka
            let top = [4, 30, 1_001][round % 3];
            let prices: Vec<i32> = (0..n).map(|_| random.below(top) as i32).collect();
            let k = 1 + random.below(35) as i32;
            check(k, &prices, reference(k, &prices));
        }
    }

    #[test]
    fn largest_inputs() {
        let saw: Vec<i32> = (0..1_000).map(|day| day % 2 * 1_000).collect();
        check(1, &saw, 1_000);
        check(100, &saw, 100_000);
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for k in [1, 2, 50, 99, 100] {
            let prices: Vec<i32> = (0..1_000).map(|_| random.below(1_001) as i32).collect();
            check(k, &prices, reference(k, &prices));
        }
    }
}
