//! Svakog dana čekaj ili trguj, a posle prodaje preskoči jedan dan.

/// Rekurzija proba obe odluke; današnja prodaja troši i sutrašnji dan.
pub fn max_profit(prices: Vec<i32>) -> i32 {
    /// Najviše što se od ovog dana može dobiti, sa akcijom ili bez nje.
    fn best(prices: &[i32], holding: bool) -> i32 {
        let Some((&price, rest)) = prices.split_first() else {
            return 0;
        };
        // Ne radi ništa: sutra je stanje isto.
        let wait = best(rest, holding);
        let trade = if holding {
            // Sutra je pauza. Ako sutra ne postoji, ostaje prazan deo.
            let after_pause = rest.get(1..).unwrap_or_default();
            price + best(after_pause, false)
        } else {
            best(rest, true) - price
        };
        wait.max(trade)
    }
    best(&prices, false)
}
