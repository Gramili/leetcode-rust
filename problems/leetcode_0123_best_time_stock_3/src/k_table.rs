//! DP po broju trgovina: red tabele za t trgovina se računa iz reda za
//! t − 1. Opšte za bilo koje k; ovde k = 2. Vreme O(k · n), memorija O(n).

pub fn max_profit(prices: Vec<i32>) -> i32 {
    const TRADES: usize = 2;
    // row[day]: najveća zarada do tog dana sa najviše t trgovina.
    let mut row = vec![0; prices.len()];

    for _ in 0..TRADES {
        // Najbolje „zarada pre kupovine minus cena kupovine“ do sada.
        let mut ready = i32::MIN;
        let mut next = vec![0; prices.len()];
        for (day, &price) in prices.iter().enumerate() {
            ready = ready.max(row[day] - price);
            let previous = if day > 0 { next[day - 1] } else { 0 };
            next[day] = previous.max(ready + price);
        }
        row = next;
    }
    row.last().copied().unwrap_or(0)
}
