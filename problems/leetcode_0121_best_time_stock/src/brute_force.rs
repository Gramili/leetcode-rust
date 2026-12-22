//! Gruba sila: svaki dan kupovine sa svakim kasnijim danom prodaje.
//! Vreme O(n²), dodatna memorija O(1).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    let mut best = 0;

    for (buy, &paid) in prices.iter().enumerate() {
        // Prodaja je moguća samo posle kupovine.
        for &sold in &prices[buy + 1..] {
            best = best.max(sold - paid);
        }
    }
    best
}
