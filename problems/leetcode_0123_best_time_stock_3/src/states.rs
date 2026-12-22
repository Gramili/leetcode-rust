//! DP sa četiri stanja: prva kupovina, prva prodaja, druga kupovina i
//! druga prodaja. Vreme O(n), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    // Pre prvog dana se ne može držati akcija; MIN to označava.
    let (mut buy1, mut sell1) = (i32::MIN, 0);
    let (mut buy2, mut sell2) = (i32::MIN, 0);

    for &price in &prices {
        // Svako stanje čita prethodno u lancu, već ažurirano za danas.
        buy1 = buy1.max(-price);
        sell1 = sell1.max(buy1 + price);
        buy2 = buy2.max(sell1 - price);
        sell2 = sell2.max(buy2 + price);
    }
    sell2
}
