//! Po skupu preostalih: isti ostatak se računa jednom, ma kako je nastao.

/// Bit i u broju `set` kaže da balon i još nije pukao.
pub fn max_coins(nums: Vec<i32>) -> i32 {
    let mut best = vec![0; 1 << nums.len()];
    // skup bez jednog balona je manji broj, pa je već izračunat
    for set in 1..best.len() {
        for i in 0..nums.len() {
            if set & (1 << i) == 0 {
                continue;
            }
            // najbliži preostali sa obe strane; ako ga nema, računa se 1
            let lower = set & ((1 << i) - 1);
            let upper = set >> (i + 1);
            let before = match lower {
                0 => 1,
                _ => nums[lower.ilog2() as usize],
            };
            let after = match upper {
                0 => 1,
                _ => nums[i + 1 + upper.trailing_zeros() as usize],
            };
            let coins = before * nums[i] * after + best[set ^ (1 << i)];
            best[set] = best[set].max(coins);
        }
    }
    best[best.len() - 1]
}
