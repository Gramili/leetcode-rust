//! DP sa dva stanja: najviše novca na kraju dana bez akcije i sa akcijom
//! u ruci. Vreme O(n), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    // Prvog dana: ili se ništa ne kupi, ili se kupi po prvoj ceni.
    let (mut free, mut hold) = (0, -prices[0]);

    for &price in &prices[1..] {
        // Oba nova stanja se računaju iz jučerašnjih.
        (free, hold) = (free.max(hold + price), hold.max(free - price));
    }
    free
}
