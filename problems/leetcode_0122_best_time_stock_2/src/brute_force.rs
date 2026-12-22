//! Gruba sila: svakog dana se proba i da se ništa ne radi, i da se kupi
//! ili proda. Vreme O(2ⁿ), dodatna memorija O(n) za pozive.

pub fn max_profit(prices: Vec<i32>) -> i32 {
    /// Najveća zarada od ostatka dana; `paid` je cena akcije u ruci.
    fn best(days: &[i32], paid: Option<i32>) -> i32 {
        let Some((&price, rest)) = days.split_first() else {
            // Dani su prošli; akcija koja ostane u ruci ne vredi ništa.
            return 0;
        };
        let wait = best(rest, paid);
        let trade = match paid {
            None => best(rest, Some(price)),
            Some(cost) => price - cost + best(rest, None),
        };
        wait.max(trade)
    }
    best(&prices, None)
}
